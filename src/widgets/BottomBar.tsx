import React from 'react';
import { MainTab, useGameStore } from '../entities/user/model/useGameStore';
import { getTranslation } from '../shared/i18n/dictionaries';
import { LEVEL_SPECS, SKINS_CATALOG } from '../shared/config/gameData';
import { triggerTelegramSelectionHaptic } from '../shared/lib/telegramMiniAppEngine';

export const BottomBar: React.FC = () => {
  const {
    lang,
    activeTab,
    setTab,
    characterLevel,
    previewLevelOverride,
    customLevelVisuals,
    customStoreSkins,
    equippedSkin,
    unclaimedReferralCheese,
    hasUnreadFriendsActivity,
    botOwnerConfig,
  } = useGameStore();
  const t = getTranslation(lang);
  const airdropPhase = botOwnerConfig?.airdropPhase || 'mining';
  const isEndGameLocked = airdropPhase !== 'mining';

  const activeLevelNum = previewLevelOverride ?? characterLevel;
  const levelSpec = LEVEL_SPECS.find((l) => l.level === activeLevelNum) || LEVEL_SPECS[0];
  const customStoreEquipped =
    previewLevelOverride === null
      ? customStoreSkins.find((s) => s.id === equippedSkin)
      : undefined;
  const customLvl = customLevelVisuals[activeLevelNum];
  const skinSpec =
    previewLevelOverride === null && equippedSkin !== 'default_rat'
      ? SKINS_CATALOG.find((s) => s.id === equippedSkin)
      : undefined;
  const rawCenterImgSrc =
    customStoreEquipped?.ratImage ||
    customLvl?.ratImage ||
    skinSpec?.image ||
    levelSpec.image;
  const centerImgSrc = rawCenterImgSrc.startsWith('/assets/mice/')
    ? `${rawCenterImgSrc.split('?')[0]}?v=75`
    : rawCenterImgSrc;

  // RTL Order (Right to Left): ارتقا -> شهر -> استخراج -> دوستان -> ماموریت‌ها
  const navItems: {
    id: MainTab;
    label: string;
    renderIcon: (isActive: boolean) => React.ReactNode;
  }[] = [
    {
      id: 'improve',
      label: t.nav_improve_short,
      renderIcon: (isActive) => (
        <svg viewBox="0 0 36 36" className="w-[32px] h-[32px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]" fill="none">
          <defs>
            <linearGradient id="impBg" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor={isActive ? '#3B82F6' : '#38496B'} />
              <stop offset="1" stopColor={isActive ? '#1D4ED8' : '#24314D'} />
            </linearGradient>
            <linearGradient id="impStroke" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#93C5FD" stopOpacity={isActive ? '0.8' : '0.35'} />
              <stop offset="1" stopColor="#1E3A8A" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <rect
            x="4"
            y="4"
            width="28"
            height="28"
            rx="8.5"
            fill="url(#impBg)"
            stroke="url(#impStroke)"
            strokeWidth="1.4"
          />
          <path
            d="M11 23L16.2 17.8L19.8 21.2L25 13.5M25 13.5H20.2M25 13.5V18.3"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: 'city',
      label: t.nav_city_short,
      renderIcon: () => (
        <svg viewBox="0 0 36 36" className="w-[32px] h-[32px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]" fill="none">
          <defs>
            <linearGradient id="cityLeft" x1="5" y1="13" x2="14" y2="31" gradientUnits="userSpaceOnUse">
              <stop stopColor="#60A5FA" />
              <stop offset="1" stopColor="#2563EB" />
            </linearGradient>
            <linearGradient id="cityCenter" x1="13" y1="6" x2="24" y2="31" gradientUnits="userSpaceOnUse">
              <stop stopColor="#BAE6FD" />
              <stop offset="0.5" stopColor="#60A5FA" />
              <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="cityRight" x1="22" y1="15" x2="31" y2="31" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#1E40AF" />
            </linearGradient>
          </defs>
          {/* Left Tower */}
          <rect x="5" y="13" width="9" height="18" rx="2" fill="url(#cityLeft)" />
          <rect x="7.2" y="16" width="2" height="2" rx="0.5" fill="#E0F2FE" fillOpacity="0.85" />
          <rect x="7.2" y="20" width="2" height="2" rx="0.5" fill="#E0F2FE" fillOpacity="0.85" />
          <rect x="7.2" y="24" width="2" height="2" rx="0.5" fill="#E0F2FE" fillOpacity="0.85" />
          {/* Right Tower */}
          <rect x="22" y="15" width="9" height="16" rx="2" fill="url(#cityRight)" />
          <rect x="25.5" y="18" width="2.2" height="2" rx="0.5" fill="#E0F2FE" fillOpacity="0.85" />
          <rect x="25.5" y="22" width="2.2" height="2" rx="0.5" fill="#E0F2FE" fillOpacity="0.85" />
          {/* Center Main Skyscraper */}
          <rect x="12.5" y="6" width="11" height="25" rx="2.2" fill="url(#cityCenter)" stroke="#E0F2FE" strokeOpacity="0.35" strokeWidth="0.8" />
          <rect x="15" y="9.5" width="2.2" height="2.2" rx="0.6" fill="#0F172A" fillOpacity="0.65" />
          <rect x="18.8" y="9.5" width="2.2" height="2.2" rx="0.6" fill="#0F172A" fillOpacity="0.65" />
          <rect x="15" y="13.8" width="2.2" height="2.2" rx="0.6" fill="#0F172A" fillOpacity="0.65" />
          <rect x="18.8" y="13.8" width="2.2" height="2.2" rx="0.6" fill="#0F172A" fillOpacity="0.65" />
          <rect x="15" y="18.1" width="2.2" height="2.2" rx="0.6" fill="#0F172A" fillOpacity="0.65" />
          <rect x="18.8" y="18.1" width="2.2" height="2.2" rx="0.6" fill="#0F172A" fillOpacity="0.65" />
          <rect x="16.5" y="25" width="3" height="6" rx="1" fill="#0F172A" fillOpacity="0.75" />
        </svg>
      ),
    },
    {
      id: 'mining',
      label: t.nav_mining,
      renderIcon: (isActive) => (
        <div
          className={`w-[32px] h-[32px] rounded-[9px] overflow-hidden border bg-[#0B1622] transition-transform shadow-[0_3px_8px_rgba(0,0,0,0.5)] ${
            isActive
              ? 'border-[#60A5FA] ring-2 ring-[#3B82F6]/35'
              : 'border-amber-300/60'
          }`}
        >
          <img
            src={centerImgSrc}
            alt="استخراج"
            width={32}
            height={32}
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
        </div>
      ),
    },
    {
      id: 'friends',
      label: t.nav_friends_short,
      renderIcon: () => (
        <div className="relative w-[32px] h-[32px] flex items-center justify-center">
          <svg viewBox="0 0 36 36" className="w-[32px] h-[32px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]" fill="none">
            <defs>
              <linearGradient id="frBack" x1="18" y1="8" x2="31" y2="28" gradientUnits="userSpaceOnUse">
                <stop stopColor="#E2E8F0" />
                <stop offset="1" stopColor="#94A3B8" />
              </linearGradient>
              <linearGradient id="frFront" x1="6" y1="7" x2="23" y2="29" gradientUnits="userSpaceOnUse">
                <stop stopColor="#93C5FD" />
                <stop offset="0.5" stopColor="#60A5FA" />
                <stop offset="1" stopColor="#2563EB" />
              </linearGradient>
            </defs>
            {/* Secondary Person (Right/Back) */}
            <circle cx="23.5" cy="13" r="4.2" fill="url(#frBack)" />
            <path
              d="M17.5 27.5C17.5 23.6 20.1 20.8 23.8 20.8C27.4 20.8 30.2 23.6 30.2 27.5C30.2 28.3 29.5 29 28.7 29H19C18.2 29 17.5 28.3 17.5 27.5Z"
              fill="url(#frBack)"
            />
            {/* Primary Person (Left/Front) */}
            <circle cx="13.5" cy="11.5" r="5" fill="url(#frFront)" />
            <path
              d="M5.8 27.8C5.8 23.1 9.2 19.8 13.5 19.8C17.8 19.8 21.2 23.1 21.2 27.8C21.2 28.7 20.5 29.4 19.6 29.4H7.4C6.5 29.4 5.8 28.7 5.8 27.8Z"
              fill="url(#frFront)"
            />
          </svg>
          {(unclaimedReferralCheese > 0 || hasUnreadFriendsActivity) && (
            <span
              data-testid="bottom-bar-friends-red-dot"
              className="absolute top-0 right-0 flex h-3 w-3"
            >
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF3B30] opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#FF3B30] ring-2 ring-[#172136]" />
            </span>
          )}
        </div>
      ),
    },
    {
      id: 'quests',
      label: t.nav_quests,
      renderIcon: () => (
        <svg viewBox="0 0 36 36" className="w-[32px] h-[32px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]" fill="none">
          <defs>
            <linearGradient id="questBoard" x1="7" y1="5" x2="29" y2="31" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE68A" />
              <stop offset="0.45" stopColor="#FBBF24" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
          {/* Golden 3D Task Board */}
          <rect
            x="7"
            y="5"
            width="22"
            height="26"
            rx="5"
            fill="url(#questBoard)"
            stroke="#FEF08A"
            strokeWidth="1"
          />
          {/* Checklist Lines */}
          <path
            d="M12.5 13H23.5M12.5 18.5H23.5M12.5 24H19.5"
            stroke="#78350F"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
  ];

  // 12. Intent-based prefetching of internal route chunks before click/tap release
  const handlePrefetchTab = (tabId: MainTab) => {
    switch (tabId) {
      case 'improve':
        void import('../pages/ImproveAcademyPage');
        break;
      case 'city':
        void import('../pages/CityHubPage');
        break;
      case 'friends':
        void import('../pages/FriendsSyndicatesPage');
        break;
      case 'quests':
        void import('../pages/QuestsPage');
        break;
      case 'airdrop':
        void import('../pages/AirdropWalletPage');
        break;
      default:
        break;
    }
  };

  if (isEndGameLocked) {
    return (
      <nav
        dir="rtl"
        data-testid="bottom-bar-endgame-locked"
        aria-label="نوار پیمایش پایان بازی"
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#172136]/98 border-t border-amber-400/25 backdrop-blur-xl px-4 z-40 select-none"
      >
        <div className="flex items-center justify-between h-[64px] text-xs font-bold text-amber-200">
          <span>🔒 فصل استخراج به پایان رسیده است (فقط صفحه ایردراپ فعال است)</span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 font-black">
            Airdrop
          </span>
        </div>
      </nav>
    );
  }

  return (
    <nav
      dir="rtl"
      aria-label="نوار پیمایش پایین"
      className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#172136]/98 border-t border-white/[0.08] backdrop-blur-xl px-2 z-40 select-none"
    >
      <div className="grid grid-cols-5 items-stretch h-[68px]">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              data-testid={`nav-${item.id}`}
              onPointerEnter={() => handlePrefetchTab(item.id)}
              onTouchStart={() => handlePrefetchTab(item.id)}
              onClick={() => {
                triggerTelegramSelectionHaptic(useGameStore.getState().hapticsEnabled);
                setTab(item.id);
              }}
              className={`relative flex flex-col items-center justify-center pt-1.5 pb-1 transition-transform active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-b from-[#3B82F6]/25 via-[#3B82F6]/08 to-transparent text-white'
                  : 'text-[#8E9BB0] hover:text-white/90'
              }`}
            >
              {/* Active Top Blue Indicator Bar */}
              {isActive && (
                <span className="absolute top-0 inset-x-2 h-[3px] bg-[#3B82F6] rounded-b-full shadow-[0_2px_10px_rgba(59,130,246,0.95)]" />
              )}

              <div className="w-[34px] h-[34px] flex items-center justify-center shrink-0">
                {item.renderIcon(isActive)}
              </div>

              <span
                className={`text-[11.5px] leading-none mt-[5px] tracking-tight ${
                  isActive ? 'font-extrabold text-white' : 'font-semibold text-[#8E9BB0]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
