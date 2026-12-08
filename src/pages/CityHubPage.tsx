import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { getTranslation, isRtlLanguage } from '../shared/i18n/dictionaries';
import { SKINS_CATALOG } from '../shared/config/gameData';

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

const StockExchangeView = lazyWithRetry(() =>
  import('../widgets/StockExchangeView').then((m) => ({ default: m.StockExchangeView }))
);
const PremiumStoreView = lazyWithRetry(() =>
  import('../widgets/PremiumStoreView').then((m) => ({ default: m.PremiumStoreView }))
);
const NegotiationsBattleView = lazyWithRetry(() =>
  import('../widgets/NegotiationsBattleView').then((m) => ({ default: m.NegotiationsBattleView }))
);
const HypeZoneView = lazyWithRetry(() =>
  import('../widgets/HypeZoneView').then((m) => ({ default: m.HypeZoneView }))
);
const LuckyBoxView = lazyWithRetry(() =>
  import('../widgets/LuckyBoxView').then((m) => ({ default: m.LuckyBoxView }))
);
const CommunitiesView = lazyWithRetry(() =>
  import('../widgets/CommunitiesView').then((m) => ({ default: m.CommunitiesView }))
);

type DistrictId = 'investments' | 'store' | 'hype' | 'battles' | 'luckybox' | 'communities';

export const CityHubPage: React.FC = () => {
  const lang = useGameStore((s) => s.lang);
  const hapticsEnabled = useGameStore((s) => s.hapticsEnabled);
  const citySubScreen = useGameStore((s) => s.citySubScreen);
  const setCitySubScreen = useGameStore((s) => s.setCitySubScreen);
  const botOwnerConfig = useGameStore((s) => s.botOwnerConfig);
  const addToast = useGameStore((s) => s.addToast);
  const t = getTranslation(lang);
  const isFa = isRtlLanguage(lang);
  const [activePin, setActivePin] = useState<DistrictId | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pinScaleY, setPinScaleY] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateAspect = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const scaleX = rect.width / 485;
        const scaleY = rect.height / 742;
        const ratio = scaleX / scaleY;
        setPinScaleY(Math.max(0.72, Math.min(1.28, ratio)));
      }
    };

    updateAspect();
    const ro = new ResizeObserver(updateAspect);
    ro.observe(el);
    window.addEventListener('resize', updateAspect);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateAspect);
    };
  }, [citySubScreen]);

  const handlePinClick = (id: DistrictId) => {
    if (hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(12);
    }
    const pausedToast = () =>
      addToast(
        isFa ? 'موقتاً در حال بروزرسانی' : 'Temporarily Paused',
        isFa ? 'این بخش برای ارتقای سرور موقتاً بسته است.' : 'This module is paused for maintenance.',
        'warning'
      );

    if (id === 'investments') {
      if (botOwnerConfig?.stockExchangeEnabled === false) return pausedToast();
      setCitySubScreen('investments');
      return;
    }
    if (id === 'store') {
      if (botOwnerConfig?.starsStoreEnabled === false) return pausedToast();
      setCitySubScreen('skins');
      return;
    }
    if (id === 'hype') {
      setCitySubScreen('hype');
      return;
    }
    if (id === 'battles') {
      if (botOwnerConfig?.pvpArenaEnabled === false) return pausedToast();
      setCitySubScreen('pvp');
      return;
    }
    if (id === 'luckybox') {
      if (botOwnerConfig?.luckyBoxesEnabled === false) return pausedToast();
      setCitySubScreen('lucky_box');
      return;
    }
    if (id === 'communities') {
      setCitySubScreen('communities');
      return;
    }
    setActivePin((prev) => (prev === id ? null : id));
  };

  const pinTransform = (cx: number, cy: number) =>
    `translate(${cx}, ${cy}) scale(1, ${pinScaleY.toFixed(4)}) translate(${-cx}, ${-cy})`;

  if (citySubScreen !== 'hub') {
    return (
      <Suspense
        fallback={
          <div className="min-h-[calc(100dvh-68px)] bg-[#151F34] px-4 pt-20 pb-24 space-y-3 animate-pulse">
            <div className="h-24 rounded-2xl bg-white/[0.06]" />
            <div className="h-40 rounded-2xl bg-white/[0.05]" />
          </div>
        }
      >
        {citySubScreen === 'investments' && (
          <StockExchangeView onBackToCity={() => setCitySubScreen('hub')} />
        )}
        {citySubScreen === 'skins' && (
          <PremiumStoreView onBackToCity={() => setCitySubScreen('hub')} />
        )}
        {citySubScreen === 'hype' && (
          <HypeZoneView onBackToCity={() => setCitySubScreen('hub')} />
        )}
        {citySubScreen === 'pvp' && (
          <NegotiationsBattleView onBackToCity={() => setCitySubScreen('hub')} />
        )}
        {citySubScreen === 'lucky_box' && (
          <LuckyBoxView onBackToCity={() => setCitySubScreen('hub')} />
        )}
        {citySubScreen === 'communities' && (
          <CommunitiesView onBackToCity={() => setCitySubScreen('hub')} />
        )}
      </Suspense>
    );
  }

  const withV40 = (raw: string) =>
    raw.startsWith('/assets/mice/') ? `${raw.split('?')[0]}?v=75` : raw;

  const storeLeftImg = withV40(
    SKINS_CATALOG.find((s) => s.id === 'epic_golden_armor_mogul')?.image || SKINS_CATALOG[0].image
  );
  const storeRightImg = withV40(
    SKINS_CATALOG.find((s) => s.id === 'basic_area51_visionary')?.image || SKINS_CATALOG[1].image
  );
  const hypeImg = withV40(
    SKINS_CATALOG.find((s) => s.id === 'basic_pink_influencer')?.image || SKINS_CATALOG[0].image
  );
  const commImg1 = withV40(
    SKINS_CATALOG.find((s) => s.id === 'default_rat')?.image || SKINS_CATALOG[0].image
  );
  const commImg2 = withV40(
    SKINS_CATALOG.find((s) => s.id === 'basic_surfer_trader')?.image || SKINS_CATALOG[1].image
  );
  const commImg3 = withV40(
    SKINS_CATALOG.find((s) => s.id === 'basic_redhead_quant')?.image || SKINS_CATALOG[5].image
  );

  return (
    <div
      ref={containerRef}
      dir={isFa ? 'rtl' : 'ltr'}
      data-testid="city-hub-page"
      className="relative w-full h-[calc(100dvh-68px)] overflow-hidden select-none bg-[#162032]"
    >
      {/* =====================================================================
          UNIFIED 485x742 VECTOR + HIGH-RES RASTER ISOMETRIC CITY STAGE
          preserveAspectRatio="none" guarantees 0% top/bottom clipping on ANY
          screen height (laptop, mobile, desktop), so all 6 districts including
          جوامع (Communities) at the bottom-right are 100% visible at all times.
         ===================================================================== */}
      <svg
        viewBox="0 0 485 742"
        preserveAspectRatio="none"
        className="w-full h-full block select-none"
      >
        <defs>
          {/* Drop Shadow for District Medallions */}
          <filter id="cityPinShadow" x="-25%" y="-25%" width="150%" height="155%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#020617" floodOpacity="0.65" />
          </filter>

          {/* Drop Shadow for Blue Pill Labels */}
          <filter id="cityPillShadow" x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#020617" floodOpacity="0.6" />
          </filter>

          {/* Glow Filter for Lightning Bolt & Star */}
          <filter id="cityNeonGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#38BDF8" floodOpacity="0.85" />
          </filter>

          <filter id="cityStarGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#F59E0B" floodOpacity="0.85" />
          </filter>

          {/* Golden Hour Sunlight Gradient */}
          <radialGradient id="goldenSunbeam" cx="15%" cy="8%" r="65%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.22" />
            <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>

          {/* Warm Streetlamp Pool Gradient */}
          <radialGradient id="streetLampGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>

          {/* Top & Bottom Subtle Vignette Gradients for Seamless HUD Integration */}
          <linearGradient id="topHudBlend" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#151F34" stopOpacity="0.65" />
            <stop offset="60%" stopColor="#151F34" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#151F34" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="bottomNavBlend" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F172A" stopOpacity="0" />
            <stop offset="65%" stopColor="#0F172A" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.78" />
          </linearGradient>

          {/* Royal Blue Pill Gradient (Exact X Empire #2488E8 -> #1668C4) */}
          <linearGradient id="bluePillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2B93F3" />
            <stop offset="55%" stopColor="#1E82E0" />
            <stop offset="100%" stopColor="#1567BA" />
          </linearGradient>

          {/* 3D Gold Star Gradient */}
          <linearGradient id="goldStarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="35%" stopColor="#FDE047" />
            <stop offset="75%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>

          {/* Medallion Interior Backdrops */}
          <radialGradient id="storeBgGrad" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#78350F" />
            <stop offset="60%" stopColor="#271710" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>

          <radialGradient id="hypeBgGrad" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="55%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#451A03" />
          </radialGradient>

          <linearGradient id="battleLeftBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="60%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>

          <linearGradient id="battleRightOrange" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="55%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </linearGradient>

          <linearGradient id="commBlueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          {/* Circular Clip Paths Locked to Exact Measured Circle Centers */}
          {/* 1. سرمایه‌گذاری (cx=128, cy=148.5, r=52) */}
          <clipPath id="clipInvestments">
            <circle cx="128" cy="148.5" r="52" />
          </clipPath>

          {/* 2. فروشگاه ویژه (cx=353.5, cy=208, r=38.5) */}
          <clipPath id="clipStore">
            <circle cx="353.5" cy="208" r="38.5" />
          </clipPath>
          <clipPath id="clipStoreLeft">
            <rect x="313" y="167" width="40.5" height="83" />
          </clipPath>
          <clipPath id="clipStoreRight">
            <rect x="353.5" y="167" width="40.5" height="83" />
          </clipPath>

          {/* 3. منطقه هیجان (cx=106, cy=408, r=38.5) */}
          <clipPath id="clipHype">
            <circle cx="106" cy="408" r="38.5" />
          </clipPath>

          {/* 4. نبردها (cx=390.5, cy=408, r=50.5) */}
          <clipPath id="clipBattles">
            <circle cx="390.5" cy="408" r="50.5" />
          </clipPath>
          <clipPath id="clipBattleLeftHalf">
            <polygon points="335,352 398,352 383,464 335,464" />
          </clipPath>
          <clipPath id="clipBattleRightHalf">
            <polygon points="398,352 446,352 446,464 383,464" />
          </clipPath>

          {/* 5. جعبه شانس (cx=142.5, cy=579, r=38.5) */}
          <clipPath id="clipLuckyBox">
            <circle cx="142.5" cy="579" r="38.5" />
          </clipPath>

          {/* 6. جوامع (cx=390.5, cy=616, r=39) */}
          <clipPath id="clipCommunities">
            <circle cx="390.5" cy="616" r="39" />
          </clipPath>
        </defs>

        {/* =====================================================================
            LAYER 1: CLEAN 3D ISOMETRIC CITY BACKGROUND
           ===================================================================== */}
        <image
          href="/assets/city/city_bg_clean.png"
          x="0"
          y="0"
          width="485"
          height="742"
          preserveAspectRatio="none"
          style={{ filter: 'contrast(1.06) saturate(1.12)' }}
        />

        {/* =====================================================================
            LAYER 2: LIVE GOLDEN-HOUR CITY ATMOSPHERE & STREET LIGHTS
           ===================================================================== */}
        {/* Golden-Hour Sunbeam from Upper-Left */}
        <rect x="0" y="0" width="485" height="450" fill="url(#goldenSunbeam)" pointerEvents="none" />

        {/* Warm Streetlamp Pools Along the S-Curve Avenue */}
        <ellipse cx="222" cy="272" rx="45" ry="26" fill="url(#streetLampGlow)" pointerEvents="none">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="3.5s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="272" cy="368" rx="52" ry="30" fill="url(#streetLampGlow)" pointerEvents="none">
          <animate attributeName="opacity" values="0.85;0.55;0.85" dur="4.2s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="288" cy="520" rx="48" ry="28" fill="url(#streetLampGlow)" pointerEvents="none">
          <animate attributeName="opacity" values="0.65;0.95;0.65" dur="3.8s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="225" cy="655" rx="55" ry="32" fill="url(#streetLampGlow)" pointerEvents="none">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="4.5s" repeatCount="indefinite" />
        </ellipse>

        {/* Twinkling Skyscraper & Capitol Dome Lights */}
        {[
          { cx: 234, cy: 96, r: 2.2, dur: '2.4s' },
          { cx: 412, cy: 62, r: 1.8, dur: '3.1s' },
          { cx: 438, cy: 84, r: 1.6, dur: '2.7s' },
          { cx: 382, cy: 112, r: 1.8, dur: '3.5s' },
          { cx: 112, cy: 266, r: 1.7, dur: '2.9s' },
          { cx: 132, cy: 282, r: 1.7, dur: '3.3s' },
          { cx: 446, cy: 228, r: 2.0, dur: '2.2s' },
          { cx: 248, cy: 618, r: 2.1, dur: '2.6s' },
        ].map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            fill="#FEF08A"
            pointerEvents="none"
          >
            <animate
              attributeName="opacity"
              values="0.25;0.95;0.25"
              dur={dot.dur}
              repeatCount="indefinite"
            />
          </circle>
        ))}

        {/* Bottom Edge Blend for Bottom Navigation Bar */}
        <rect x="0" y="704" width="485" height="38" fill="url(#bottomNavBlend)" pointerEvents="none" />

        {/* =====================================================================
            LAYER 3: THE 6 HIGH-RES 3D RATSRACE DISTRICT MEDALLIONS
           ===================================================================== */}

        {/* ---------------------------------------------------------------------
            PIN 1: سرمایه‌گذاری (Investments) — cx=128, cy=148.5
           --------------------------------------------------------------------- */}
        <g
          data-testid="city-pin-investments"
          onClick={() => handlePinClick('investments')}
          transform={pinTransform(128, 148.5)}
          className="cursor-pointer"
        >
          {activePin === 'investments' && (
            <circle
              cx="128"
              cy="148.5"
              r="58"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="2.5"
            >
              <animate attributeName="r" values="55;62;55" dur="1.6s" repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" values="0.9;0.2;0.9" dur="1.6s" repeatCount="indefinite" />
            </circle>
          )}

          {/* Outer Shadow & Backing Circle */}
          <circle cx="128" cy="148.5" r="54" fill="#1E293B" filter="url(#cityPinShadow)" />

          {/* Clipped 3D Golden Charging Bull Interior */}
          <g clipPath="url(#clipInvestments)">
            <image
              href="/assets/city/icon_investments_bull.jpg"
              x="60"
              y="80.5"
              width="136"
              height="136"
              preserveAspectRatio="xMidYMid slice"
            />
            <circle
              cx="128"
              cy="148.5"
              r="51.5"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.4"
              strokeWidth="2"
            />
          </g>

          {/* Crisp 3D White Circular Frame */}
          <circle
            cx="128"
            cy="148.5"
            r="53"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
          />

          {/* Overlapping Royal-Blue Pill Badge: سرمایه‌گذاری */}
          <g filter="url(#cityPillShadow)">
            <rect
              x="81"
              y="193"
              width="94"
              height="33"
              rx="10"
              fill="url(#bluePillGrad)"
              stroke="#60A5FA"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <text
              x="128"
              y="214"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="900"
              style={{ fontFamily: 'Vazirmatn, system-ui, sans-serif' }}
            >
              {t.city_investments_short}
            </text>
          </g>
        </g>

        {/* ---------------------------------------------------------------------
            PIN 2: فروشگاه ویژه (Special Store) — cx=353.5, cy=208
            Features Two 3D Pixar RatsRace Skins + 3D Golden Star at Top Center
           --------------------------------------------------------------------- */}
        <g
          data-testid="city-pin-store"
          onClick={() => handlePinClick('store')}
          transform={pinTransform(353.5, 208)}
          className="cursor-pointer"
        >
          {activePin === 'store' && (
            <circle
              cx="353.5"
              cy="208"
              r="45"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="2.5"
            >
              <animate attributeName="r" values="42;49;42" dur="1.6s" repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" values="0.9;0.2;0.9" dur="1.6s" repeatCount="indefinite" />
            </circle>
          )}

          {/* Outer Shadow & Backing Circle */}
          <circle cx="353.5" cy="208" r="40.5" fill="#1E293B" filter="url(#cityPinShadow)" />

          {/* Clipped Dual 3D Pixar VIP Mice Interior */}
          <g clipPath="url(#clipStore)">
            <image
              href="/assets/city/icon_store_vip.jpg"
              x="299.5"
              y="154"
              width="108"
              height="108"
              preserveAspectRatio="xMidYMid slice"
            />
            <circle
              cx="353.5"
              cy="208"
              r="38"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.4"
              strokeWidth="1.8"
            />
          </g>

          {/* Crisp 3D White Circular Frame */}
          <circle
            cx="353.5"
            cy="208"
            r="39.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.8"
          />

          {/* 3D Golden Star Perched at Top-Center (353.5, 166.5) */}
          <g transform="translate(353.5, 166.5)" filter="url(#cityStarGlow)">
            <polygon
              points="0,-12.5 3.6,-4 12.5,-3 5.7,3 7.8,12 0,7.2 -7.8,12 -5.7,3 -12.5,-3 -3.6,-4"
              fill="url(#goldStarGrad)"
              stroke="#FFFFFF"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </g>

          {/* Overlapping Royal-Blue Pill Badge: فروشگاه ویژه */}
          <g filter="url(#cityPillShadow)">
            <rect
              x="305.5"
              y="239"
              width="96"
              height="33"
              rx="10"
              fill="url(#bluePillGrad)"
              stroke="#60A5FA"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <text
              x="353.5"
              y="260"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="900"
              style={{ fontFamily: 'Vazirmatn, system-ui, sans-serif' }}
            >
              {t.city_store_short}
            </text>
          </g>
        </g>

        {/* ---------------------------------------------------------------------
            PIN 3: منطقه هیجان (Hype Zone) — cx=106, cy=408
            Features 3D Pixar Creator Rat on Warm Golden Spotlight Stage
           --------------------------------------------------------------------- */}
        <g
          data-testid="city-pin-hype"
          onClick={() => handlePinClick('hype')}
          transform={pinTransform(106, 408)}
          className="cursor-pointer"
        >
          {activePin === 'hype' && (
            <circle
              cx="106"
              cy="408"
              r="45"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="2.5"
            >
              <animate attributeName="r" values="42;49;42" dur="1.6s" repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" values="0.9;0.2;0.9" dur="1.6s" repeatCount="indefinite" />
            </circle>
          )}

          {/* Outer Shadow & Backing Circle */}
          <circle cx="106" cy="408" r="40.5" fill="#1E293B" filter="url(#cityPinShadow)" />

          {/* Clipped 3D Creator Mouse Studio Interior */}
          <g clipPath="url(#clipHype)">
            <image
              href="/assets/city/icon_hype_studio.jpg"
              x="52"
              y="354"
              width="108"
              height="108"
              preserveAspectRatio="xMidYMid slice"
            />
            <circle
              cx="106"
              cy="408"
              r="38"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.4"
              strokeWidth="2"
            />
          </g>

          {/* Crisp 3D White Circular Frame */}
          <circle
            cx="106"
            cy="408"
            r="39.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.8"
          />

          {/* Overlapping Royal-Blue Pill Badge: منطقه هیجان */}
          <g filter="url(#cityPillShadow)">
            <rect
              x="59"
              y="439"
              width="94"
              height="33"
              rx="10"
              fill="url(#bluePillGrad)"
              stroke="#60A5FA"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <text
              x="106"
              y="460"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="900"
              style={{ fontFamily: 'Vazirmatn, system-ui, sans-serif' }}
            >
              {t.city_hype_short}
            </text>
          </g>
        </g>

        {/* ---------------------------------------------------------------------
            PIN 4: نبردها (Battles / Negotiations) — cx=390.5, cy=408
            Features High-Res 3D Rival Mice Facing Each Other in a Split Blue/Orange
            Arena + Glowing Lightning Bolt + Crisp Medallion Border
           --------------------------------------------------------------------- */}
        <g
          data-testid="city-pin-battles"
          onClick={() => handlePinClick('battles')}
          transform={pinTransform(390.5, 408)}
          className="cursor-pointer"
        >
          {/* Subtle Ambient Pulse Ring (Static radius for stable hit-target) */}
          <circle
            cx="390.5"
            cy="408"
            r="55"
            fill="none"
            stroke="#FBBF24"
            strokeOpacity="0.45"
            strokeWidth="2"
            pointerEvents="none"
          >
            <animate attributeName="stroke-opacity" values="0.6;0.15;0.6" dur="2.2s" repeatCount="indefinite" />
          </circle>

          {/* Outer Shadow & Backing Circle */}
          <circle cx="390.5" cy="408" r="52.5" fill="#0F172A" filter="url(#cityPinShadow)" />

          {/* Clipped Split VS Battle Arena with Our Game's 3D Mice Facing Each Other */}
          <g clipPath="url(#clipBattles)">
            <image
              href="/assets/city/battles_circle_1x1.jpg"
              x="331.5"
              y="349"
              width="118"
              height="118"
              preserveAspectRatio="xMidYMid slice"
            />

            {/* Inner Golden Rim Highlight */}
            <circle
              cx="390.5"
              cy="408"
              r="49"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.5"
              strokeWidth="1.8"
            />
          </g>

          {/* Crisp 3D White Circular Frame (Matches CSS selector g:nth-of-type(4) > circle:nth-of-type(3)) */}
          <circle
            cx="390.5"
            cy="408"
            r="51.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.2"
          />

          {/* Overlapping Royal-Blue Pill Badge: نبردها */}
          <g filter="url(#cityPillShadow)">
            <rect
              x="350.5"
              y="451"
              width="80"
              height="33"
              rx="10"
              fill="url(#bluePillGrad)"
              stroke="#60A5FA"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <text
              x="390.5"
              y="472"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="900"
              style={{ fontFamily: 'Vazirmatn, system-ui, sans-serif' }}
            >
              {t.city_pvp_short}
            </text>
          </g>
        </g>

        {/* ---------------------------------------------------------------------
            PIN 5: جعبه شانس (Lucky Box) — cx=142.5, cy=579
            Features 3D Red & Gold Gift Box
           --------------------------------------------------------------------- */}
        <g
          data-testid="city-pin-luckybox"
          onClick={() => handlePinClick('luckybox')}
          transform={pinTransform(142.5, 579)}
          className="cursor-pointer"
        >
          {activePin === 'luckybox' && (
            <circle
              cx="142.5"
              cy="579"
              r="45"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="2.5"
            >
              <animate attributeName="r" values="42;49;42" dur="1.6s" repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" values="0.9;0.2;0.9" dur="1.6s" repeatCount="indefinite" />
            </circle>
          )}

          {/* Outer Shadow & Backing Circle */}
          <circle cx="142.5" cy="579" r="40.5" fill="#1E293B" filter="url(#cityPinShadow)" />

          {/* Clipped 3D Red & Gold Gift Box Interior */}
          <g clipPath="url(#clipLuckyBox)">
            <image
              href="/assets/city/icon_luckybox_gift.jpg"
              x="91.5"
              y="528"
              width="102"
              height="102"
              preserveAspectRatio="xMidYMid slice"
            />
            <circle
              cx="142.5"
              cy="579"
              r="38"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.4"
              strokeWidth="1.8"
            />
          </g>

          {/* Crisp 3D White Circular Frame */}
          <circle
            cx="142.5"
            cy="579"
            r="39.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.8"
          />

          {/* Overlapping Royal-Blue Pill Badge: جعبه شانس */}
          <g filter="url(#cityPillShadow)">
            <rect
              x="98.5"
              y="610"
              width="88"
              height="33"
              rx="10"
              fill="url(#bluePillGrad)"
              stroke="#60A5FA"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <text
              x="142.5"
              y="631"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="900"
              style={{ fontFamily: 'Vazirmatn, system-ui, sans-serif' }}
            >
              {t.city_luckybox_short}
            </text>
          </g>
        </g>

        {/* ---------------------------------------------------------------------
            PIN 6: جوامع (Communities) — cx=390.5, cy=616
            Positioned with ample bottom margin above the BottomBar so it is
            100% visible on all screen heights!
           --------------------------------------------------------------------- */}
        <g
          data-testid="city-pin-communities"
          onClick={() => handlePinClick('communities')}
          transform={pinTransform(390.5, 616)}
          className="cursor-pointer"
        >
          {activePin === 'communities' && (
            <circle
              cx="390.5"
              cy="616"
              r="45"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.5"
            >
              <animate attributeName="r" values="42;49;42" dur="1.6s" repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" values="0.9;0.2;0.9" dur="1.6s" repeatCount="indefinite" />
            </circle>
          )}

          {/* Outer Shadow & Backing Circle */}
          <circle cx="390.5" cy="616" r="40.5" fill="#1D4ED8" filter="url(#cityPinShadow)" />

          {/* Clipped Telegram Paper Plane + 3D Syndicate Mice Interior */}
          <g clipPath="url(#clipCommunities)">
            <image
              href="/assets/city/icon_communities_syndicate.jpg"
              x="336.5"
              y="562"
              width="108"
              height="108"
              preserveAspectRatio="xMidYMid slice"
            />
            <circle
              cx="390.5"
              cy="616"
              r="38.5"
              fill="none"
              stroke="#93C5FD"
              strokeOpacity="0.45"
              strokeWidth="1.8"
            />
          </g>

          {/* Crisp 3D White Circular Frame */}
          <circle
            cx="390.5"
            cy="616"
            r="39.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.8"
          />

          {/* Overlapping Royal-Blue Pill Badge: جوامع */}
          <g filter="url(#cityPillShadow)">
            <rect
              x="354.5"
              y="647"
              width="72"
              height="33"
              rx="10"
              fill="url(#bluePillGrad)"
              stroke="#60A5FA"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <text
              x="390.5"
              y="668"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="900"
              style={{ fontFamily: 'Vazirmatn, system-ui, sans-serif' }}
            >
              {t.city_communities_short}
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
};
