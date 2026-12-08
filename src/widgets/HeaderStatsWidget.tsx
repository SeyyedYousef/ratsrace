import React from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { getTranslation } from '../shared/i18n/dictionaries';
import { LEVEL_SPECS, SKINS_CATALOG } from '../shared/config/gameData';
import {
  AvatarFrameOrnamentSvg,
  getAvatarFrameById,
} from '../shared/config/avatarFramesCatalog';
import { calculateRebirthMultiplier } from '../shared/lib/economyEngine';

interface Props {
  onOpenSettings: () => void;
  onOpenStarsStore?: () => void;
  onOpenAdminAudit?: () => void;
}

export function formatXEmpireNumber(num: number): string {
  if (num >= 1_000_000_000_000) return `${(num / 1_000_000_000_000).toFixed(1)}T`;
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 10_000) return `${(num / 1_000).toFixed(1)}K`;
  return Math.floor(num).toLocaleString('en-US');
}

export const GoldCoinIcon: React.FC<{
  className?: string;
  withUpArrow?: boolean;
}> = React.memo(({ className = 'w-4 h-4', withUpArrow = false }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}>
      <svg
        viewBox="0 0 36 36"
        className="w-full h-full overflow-visible drop-shadow-[0_2px_5px_rgba(0,0,0,0.55)]"
        fill="none"
      >
        <defs>
          <linearGradient id={`rim_${uid}`} x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="22%" stopColor="#FDE047" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="85%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id={`edge_${uid}`} x1="6" y1="18" x2="30" y2="35" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B45309" />
            <stop offset="50%" stopColor="#78350F" />
            <stop offset="100%" stopColor="#451A03" />
          </linearGradient>
          <linearGradient id={`dish_${uid}`} x1="8" y1="7" x2="28" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B45309" />
            <stop offset="35%" stopColor="#D97706" />
            <stop offset="75%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#FDE047" />
          </linearGradient>
          <linearGradient id={`star_${uid}`} x1="11" y1="9" x2="25" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="30%" stopColor="#FEF08A" />
            <stop offset="70%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`shine_${uid}`} x1="6" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <circle cx="18" cy="19.4" r="15.4" fill={`url(#edge_${uid})`} />
        <circle
          cx="18"
          cy="17.5"
          r="15.4"
          fill={`url(#rim_${uid})`}
          stroke="#FEF08A"
          strokeWidth="0.9"
        />
        <circle
          cx="18"
          cy="17.5"
          r="13.7"
          stroke="#92400E"
          strokeOpacity="0.35"
          strokeWidth="1.1"
          strokeDasharray="2.2 2.2"
        />
        <circle
          cx="18"
          cy="17.5"
          r="11.8"
          fill={`url(#dish_${uid})`}
          stroke="#FEF08A"
          strokeOpacity="0.7"
          strokeWidth="0.8"
        />
        <path
          d="M7.2 15.5C8.2 9.8 12.6 6.2 18 6.2C23.4 6.2 27.8 9.8 28.8 15.5"
          stroke="#78350F"
          strokeOpacity="0.55"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M8.5 12.5C10.5 8.2 14.8 6 19.5 6.5C15.5 9.5 11.5 13.5 9.2 18.5C8.1 16.5 7.9 14.2 8.5 12.5Z"
          fill={`url(#shine_${uid})`}
        />
        {/* Minted Die Shadow — Purpose-Built 36x36 Sovereign Mouse-King Bullion Relief */}
        <path
          d="M18 7.5 L20.1 11.4 Q21.5 11.7 23.6 9.4 L23 13.4 C25.9 10.1 29.2 10.6 29.3 14.3 C29.4 17.2 27.2 19.3 24.1 19.9 C24.3 21.1 23.8 22.3 22.4 23.8 L19.4 27.1 Q18 28.6 16.6 27.1 L13.6 23.8 C12.2 22.3 11.7 21.1 11.9 19.9 C8.8 19.3 6.6 17.2 6.7 14.3 C6.8 10.6 10.1 10.1 13 13.4 L12.4 9.4 Q14.5 11.7 15.9 11.4 Z"
          fill="#6B2B06"
          fillOpacity="0.82"
          transform="translate(0, 1.05)"
        />
        {/* Minted Raised 3D Left-Lit Champagne Bullion Relief */}
        <path
          d="M18 7.5 L15.9 11.4 Q14.5 11.7 12.4 9.4 L13 13.4 C10.1 10.1 6.8 10.6 6.7 14.3 C6.6 17.2 8.8 19.3 11.9 19.9 C11.7 21.1 12.2 22.3 13.6 23.8 L16.6 27.1 Q17.3 27.8 18 27.9 Z"
          fill="#FEF9C3"
        />
        {/* Minted Raised 3D Right-Shaded 24K Bullion Relief */}
        <path
          d="M18 7.5 L20.1 11.4 Q21.5 11.7 23.6 9.4 L23 13.4 C25.9 10.1 29.2 10.6 29.3 14.3 C29.4 17.2 27.2 19.3 24.1 19.9 C24.3 21.1 23.8 22.3 22.4 23.8 L19.4 27.1 Q18.7 27.8 18 27.9 Z"
          fill={`url(#star_${uid})`}
        />
        {/* Swept Minted Speed Whiskers */}
        <path d="M13 21.3 Q9.2 20.4 6.4 21.2 Q9.5 21.9 13.4 22.4 Z" fill="#FEF08A" />
        <path d="M23 21.3 Q26.8 20.4 29.6 21.2 Q26.5 21.9 22.6 22.4 Z" fill={`url(#star_${uid})`} />
        {/* Crisp Specular Die Outline + Stamped Rounded Ear Hollows, Fierce Eyes & Nose Gem */}
        <path
          d="M18 7.5 L20.1 11.4 Q21.5 11.7 23.6 9.4 L23 13.4 C25.9 10.1 29.2 10.6 29.3 14.3 C29.4 17.2 27.2 19.3 24.1 19.9 C24.3 21.1 23.8 22.3 22.4 23.8 L19.4 27.1 Q18 28.6 16.6 27.1 L13.6 23.8 C12.2 22.3 11.7 21.1 11.9 19.9 C8.8 19.3 6.6 17.2 6.7 14.3 C6.8 10.6 10.1 10.1 13 13.4 L12.4 9.4 Q14.5 11.7 15.9 11.4 Z"
          stroke="#FFFBEB"
          strokeWidth="0.52"
          strokeLinejoin="round"
        />
        <path
          d="M12.3 14.5 C10.6 11.9 8.1 12 8 14.3 C7.9 16.2 9.4 17.7 11.7 18.2 Z"
          fill="#92400E"
          fillOpacity="0.76"
        />
        <path
          d="M23.7 14.5 C25.4 11.9 27.9 12 28 14.3 C28.1 16.2 26.6 17.7 24.3 18.2 Z"
          fill="#78350F"
          fillOpacity="0.82"
        />
        <polygon points="13.2,17.4 16.5,18.7 15.8,19.9 12.8,18.5" fill="#78350F" fillOpacity="0.92" />
        <polygon points="22.8,17.4 19.5,18.7 20.2,19.9 23.2,18.5" fill="#78350F" fillOpacity="0.92" />
        <polygon points="18,23.6 19.5,25.2 18,27 16.5,25.2" fill="#FFFFFF" fillOpacity="0.95" />
        <circle cx="11.5" cy="9.4" r="1.1" fill="#FFFFFF" fillOpacity="0.9" />
      </svg>

      {withUpArrow && (
        <svg
          viewBox="0 0 14 14"
          className="w-3 h-3 absolute -top-0.5 -right-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
          fill="none"
        >
          <path
            d="M7 11.5V2.5M7 2.5L3 6.5M7 2.5L11 6.5"
            stroke="#22C55E"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
});

export const HeaderStatsWidget: React.FC<Props> = ({
  onOpenSettings,
}) => {
  const {
    lang,
    activeTab,
    citySubScreen,
    balanceCheese,
    characterLevel,
    previewLevelOverride,
    customLevelVisuals,
    customStoreSkins,
    equippedSkin,
    equippedFrame,
    lifetimeMinedCheese,
    profitPerHour,
    openOfflineBonusModal,
    setTab,
    rebirthCount,
  } = useGameStore();
  const t = getTranslation(lang);

  const activeLevelNum = previewLevelOverride ?? characterLevel;
  const levelSpec = LEVEL_SPECS.find((l) => l.level === activeLevelNum) || LEVEL_SPECS[0];
  const nextLevelSpec = LEVEL_SPECS.find((l) => l.level === characterLevel + 1);
  const rebirthMult = calculateRebirthMultiplier(rebirthCount);
  const effectivePph = Math.round(profitPerHour * rebirthMult);
  const activeFrameSpec = getAvatarFrameById(equippedFrame);

  const customStoreEquipped =
    previewLevelOverride === null
      ? customStoreSkins.find((s) => s.id === equippedSkin)
      : undefined;
  const customLvl = customLevelVisuals[activeLevelNum];
  const skinSpec =
    previewLevelOverride === null && equippedSkin !== 'default_rat'
      ? SKINS_CATALOG.find((s) => s.id === equippedSkin)
      : undefined;
  const rawAvatarImgSrc =
    customStoreEquipped?.ratImage ||
    customLvl?.ratImage ||
    skinSpec?.image ||
    levelSpec.image;
  const avatarImgSrc = rawAvatarImgSrc.startsWith('/assets/mice/')
    ? `${rawAvatarImgSrc.split('?')[0]}?v=75`
    : rawAvatarImgSrc;

  const levelProgressPct = nextLevelSpec
    ? Math.min(100, Math.floor((lifetimeMinedCheese / nextLevelSpec.minLifetimeCheese) * 100))
    : 100;

  const isMiningTab = activeTab === 'mining';
  if (activeTab === 'profile') {
    return null;
  }
  const isFullBleedStage =
    activeTab === 'mining' ||
    activeTab === 'city' ||
    activeTab === 'leaderboard' ||
    activeTab === 'affiliate';
  const isFrostedOverlayHeader =
    activeTab === 'city' && citySubScreen !== 'hub';

  return (
    <header
      dir="rtl"
      className={`${
        isFullBleedStage
          ? isFrostedOverlayHeader
            ? 'absolute top-0 left-0 right-0 bg-[#121B2E]/88 backdrop-blur-md border-b border-white/[0.05] shadow-[0_4px_18px_rgba(0,0,0,0.28)]'
            : 'absolute top-0 left-0 right-0 bg-transparent border-none shadow-none'
          : 'sticky top-0 bg-[#151F34]/88 backdrop-blur-md border-b border-white/[0.05] shadow-[0_4px_18px_rgba(0,0,0,0.22)]'
      } z-40 px-4 pt-[13px] pb-[8px] select-none`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[16px] min-w-0">
          <button
            type="button"
            data-testid="header-user-profile-btn"
            aria-label="پروفایل و اطلاعات حساب کاربری"
            onClick={() => setTab('profile')}
            style={{
              filter: `drop-shadow(0 3px 10px ${activeFrameSpec.glowColor})`,
            }}
            className="relative w-[54px] h-[54px] rounded-[16px] shrink-0 active:scale-95 transition flex items-center justify-center p-[5px]"
          >
            <img
              src={avatarImgSrc}
              alt={levelSpec.title_fa}
              className="w-full h-full rounded-[11px] object-cover object-center bg-[#0B1622]"
            />
            <AvatarFrameOrnamentSvg
              frame={activeFrameSpec}
              className="absolute inset-0 w-full h-full z-20 pointer-events-none"
            />
            <div className="absolute inset-x-[6px] bottom-[5px] z-30 rounded-b-[10px] bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-2 pb-[3px] px-1 flex flex-col items-center pointer-events-none">
              <span
                dir="ltr"
                className="text-[10.5px] font-black text-white leading-none tracking-tight drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.95)]"
              >
                Lv. {characterLevel}
              </span>
              <div className="w-full h-[2.5px] mt-[2px] rounded-full bg-[#334155]/90 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-l from-amber-400 to-yellow-300 transition-all duration-300"
                  style={{ width: `${Math.max(16, levelProgressPct)}%` }}
                />
              </div>
            </div>
          </button>

          {/* سکه در ساعت (Directly on transparent glass — zero background box) */}
          <button
            onClick={openOfflineBonusModal}
            className="text-right transition select-none bg-transparent border-none p-0 shadow-none min-w-[92px]"
          >
            <div className="text-[11.5px] text-white/75 font-bold leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              {t.pph_header_label}
            </div>
            <div dir="ltr" className="flex items-center justify-end gap-[6px] mt-[5px]">
              <GoldCoinIcon className="w-[19px] h-[19px]" withUpArrow />
              <span className="text-[16.5px] font-black text-white font-mono-num leading-none tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                +{formatXEmpireNumber(effectivePph)}
              </span>
            </div>
          </button>
        </div>

        {/* Left Group (in RTL): [Mining: Glossy Tilted ایردراپ Capsule | Other Tabs: سکه‌ها] + 28px Golden Gap + Pure 3-Line Hamburger on far left */}
        <div className="flex items-center gap-[28px] shrink-0">
          {isMiningTab ? (
            <button
              type="button"
              data-testid="header-airdrop-pill"
              onClick={() => setTab('airdrop')}
              className="relative rotate-[4deg] pr-6 pl-4 py-[6px] rounded-full bg-gradient-to-b from-[#FF75B5] via-[#EC4899] to-[#BE185D] border border-pink-200/50 text-white text-[13px] font-black shadow-[0_5px_15px_rgba(236,72,153,0.42),inset_0_2px_2.5px_rgba(255,255,255,0.6),inset_0_-2px_4px_rgba(131,24,67,0.55)] transition active:scale-95 flex items-center"
            >
              <span className="absolute -right-2 -top-1.5 text-[20px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)] rotate-12 select-none">
                🪂
              </span>
              <span className="tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
                {t.airdrop_badge}
              </span>
            </button>
          ) : (
            <div className="text-right bg-transparent border-none p-0 shadow-none min-w-[78px]">
              <div className="text-[11.5px] text-white/75 font-bold leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                {t.coins_header_label}
              </div>
              <div dir="ltr" className="flex items-center justify-end gap-[6px] mt-[5px]">
                <GoldCoinIcon className="w-[19px] h-[19px]" />
                <span className="text-[16.5px] font-black text-white font-mono-num leading-none tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {formatXEmpireNumber(balanceCheese)}
                </span>
              </div>
            </div>
          )}

          {/* Pure 3-Line Hamburger Icon on Far Left (NO circle, NO border, NO background box!) */}
          <button
            type="button"
            data-testid="header-hamburger-menu-btn"
            onClick={onOpenSettings}
            aria-label={t.menu_aria_label}
            className="p-0 bg-transparent border-none shadow-none text-white/95 hover:text-white flex items-center justify-center transition active:scale-90 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]"
          >
            <svg viewBox="0 0 24 24" className="w-[25px] h-[25px]" fill="none">
              <path
                d="M3 6.5H21M3 12H21M3 17.5H21"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};
