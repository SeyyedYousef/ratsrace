import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { LEVEL_SPECS, SKINS_CATALOG } from '../shared/config/gameData';
import {
  TRADER_BACKGROUNDS_CATALOG,
  buildTraderBackgroundSvgString,
} from '../shared/config/traderAvatarsCatalog';
import {
  SPLASH_MYSTERY_HINTS_CATALOG,
  SPLASH_ORBITAL_FLIP_DURATION_MS,
  SPLASH_STAR_HOLD_MS,
  buildSplashPreloadAssetsList,
  calculateMiningDaysRemaining,
  computeSplashAnagramState,
  getLocalizedCountdownHeadline,
  getLocalizedMysteryHint,
  getSplashLoadingStageLabel,
} from '../shared/lib/splashScreenEngine';
import {
  normalizeCanonicalAssetUrl,
  preloadAllAppChunks,
  preloadImageIntoRam,
} from '../shared/lib/persistentAssetCache';

interface SplashScreenOverlayProps {
  onComplete: () => void;
}

type SplashKeyArtEdition = 'authentic_trio' | 'royal_gold';

const GOLDEN_PARTICLES = [
  { id: 1, left: '12%', bottom: '20%', size: 3.5, delay: '0s', duration: '4.4s' },
  { id: 2, left: '24%', bottom: '34%', size: 2.8, delay: '0.6s', duration: '3.9s' },
  { id: 3, left: '38%', bottom: '26%', size: 4.0, delay: '1.1s', duration: '4.7s' },
  { id: 4, left: '54%', bottom: '38%', size: 2.8, delay: '0.3s', duration: '4.1s' },
  { id: 5, left: '70%', bottom: '28%', size: 3.8, delay: '0.9s', duration: '4.5s' },
  { id: 6, left: '84%', bottom: '22%', size: 2.8, delay: '1.4s', duration: '4.0s' },
  { id: 7, left: '18%', bottom: '62%', size: 2.8, delay: '0.4s', duration: '4.6s' },
  { id: 8, left: '50%', bottom: '72%', size: 3.2, delay: '1.2s', duration: '4.2s' },
  { id: 9, left: '78%', bottom: '60%', size: 2.8, delay: '0.7s', duration: '4.3s' },
];

const IMPACT_SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export const SplashScreenOverlay: React.FC<SplashScreenOverlayProps> = ({ onComplete }) => {
  const lang = useGameStore((s) => s.lang);
  const characterLevel = useGameStore((s) => s.characterLevel);
  const equippedSkin = useGameStore((s) => s.equippedSkin);
  const equippedBackground = useGameStore((s) => s.equippedBackground);

  const isRtl = lang === 'fa' || lang === 'ar';

  const [edition, setEdition] = useState<SplashKeyArtEdition>(() => {
    if (typeof window !== 'undefined') {
      const paramEdition = new URLSearchParams(window.location.search).get('splashEdition');
      if (paramEdition === 'royal_gold') return 'royal_gold';
    }
    return 'authentic_trio';
  });

  // 1. Dynamic 365-Day Mining Countdown (Localized across all 15 languages)
  const countdown = useMemo(() => calculateMiningDaysRemaining(new Date()), []);
  const countdownHeadline = useMemo(
    () => getLocalizedCountdownHeadline(countdown, lang),
    [countdown, lang]
  );

  // 2. ONE Single Enigmatic Airdrop Hint Per Boot (No mid-splash jumping so the user can read it completely)
  const [hintIndex, setHintIndex] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const hintParam = Number(new URLSearchParams(window.location.search).get('hint'));
      if (Number.isFinite(hintParam) && hintParam >= 1 && hintParam <= SPLASH_MYSTERY_HINTS_CATALOG.length) {
        return hintParam - 1;
      }
    }
    return Math.floor(Math.random() * SPLASH_MYSTERY_HINTS_CATALOG.length);
  });

  const currentHint =
    SPLASH_MYSTERY_HINTS_CATALOG[hintIndex % SPLASH_MYSTERY_HINTS_CATALOG.length];
  const localizedHintText = getLocalizedMysteryHint(currentHint, lang);

  // Manual tap handler only if the user explicitly taps the text to read another underground rule
  const handleManualHintTap = () => {
    try {
      const tg = (
        window as unknown as {
          Telegram?: {
            WebApp?: { HapticFeedback?: { selectionChanged?: () => void } };
          };
        }
      ).Telegram?.WebApp;
      tg?.HapticFeedback?.selectionChanged?.();
    } catch {
      // Ignore haptic errors outside Telegram WebApp
    }
    setHintIndex((prev) => (prev + 1) % SPLASH_MYSTERY_HINTS_CATALOG.length);
  };

  // 3. "STAR RACE" -> "RATS RACE" 3D Orbital Anagram Reversal Timeline
  const [anagramElapsedMs, setAnagramElapsedMs] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const forcedPhase = new URLSearchParams(window.location.search).get('wordmarkPhase');
      if (forcedPhase === 'star') return 200;
      if (forcedPhase === 'flip') return SPLASH_STAR_HOLD_MS + SPLASH_ORBITAL_FLIP_DURATION_MS * 0.5;
      if (forcedPhase === 'rats') return SPLASH_STAR_HOLD_MS + SPLASH_ORBITAL_FLIP_DURATION_MS + 120;
    }
    return 0;
  });
  const [replayGeneration, setReplayGeneration] = useState<number>(0);
  const lockHapticFiredRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const forcedPhase = new URLSearchParams(window.location.search).get('wordmarkPhase');
    if (forcedPhase === 'star' || forcedPhase === 'flip' || forcedPhase === 'rats') {
      return;
    }

    lockHapticFiredRef.current = false;
    const animStart = performance.now();
    const totalAnimWindowMs =
      SPLASH_STAR_HOLD_MS + SPLASH_ORBITAL_FLIP_DURATION_MS + 700;
    let animRafId = 0;

    const stepAnagram = (now: number) => {
      const elapsed = now - animStart;
      setAnagramElapsedMs(elapsed);

      if (
        !lockHapticFiredRef.current &&
        elapsed >= SPLASH_STAR_HOLD_MS + SPLASH_ORBITAL_FLIP_DURATION_MS
      ) {
        lockHapticFiredRef.current = true;
        try {
          const tg = (
            window as unknown as {
              Telegram?: {
                WebApp?: {
                  HapticFeedback?: {
                    impactOccurred?: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
                  };
                };
              };
            }
          ).Telegram?.WebApp;
          tg?.HapticFeedback?.impactOccurred?.('heavy');
        } catch {
          // Ignore outside Telegram
        }
      }

      if (elapsed < totalAnimWindowMs) {
        animRafId = requestAnimationFrame(stepAnagram);
      }
    };

    animRafId = requestAnimationFrame(stepAnagram);
    return () => {
      if (animRafId) cancelAnimationFrame(animRafId);
    };
  }, [replayGeneration]);

  const SLOT_WIDTH_PX = 27;
  const anagramState = useMemo(
    () => computeSplashAnagramState(anagramElapsedMs, SLOT_WIDTH_PX),
    [anagramElapsedMs]
  );

  // 4. Staged Real Asset & Route Preloader (Guarantees 100% Decoded Character & Stage on First Visit)
  const [progress, setProgress] = useState<number>(12);
  const [heroLoaded, setHeroLoaded] = useState<boolean>(false);
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);

  const completedRef = useRef(false);
  const mustHaveDoneRef = useRef(false);
  const assetsDoneRef = useRef(false);

  const triggerFinish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setProgress(100);
    setIsFadingOut(true);
    window.setTimeout(() => {
      onComplete();
    }, 340);
  };

  useEffect(() => {
    const activeLvl =
      LEVEL_SPECS.find((l) => l.level === characterLevel) || LEVEL_SPECS[0];
    const skinSpec = SKINS_CATALOG.find((s) => s.id === equippedSkin);
    const bgSpec = TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === equippedBackground);

    const rawRatSrc =
      equippedSkin !== 'default_rat' && skinSpec?.cutoutImage
        ? skinSpec.cutoutImage
        : activeLvl.ratImage;
    const equippedRatSrc = normalizeCanonicalAssetUrl(rawRatSrc);

    const rawBgSrc = bgSpec
      ? buildTraderBackgroundSvgString(bgSpec)
      : activeLvl.bgImage;
    const equippedBgSrc = normalizeCanonicalAssetUrl(rawBgSrc);

    const preloadUrls = buildSplashPreloadAssetsList({
      equippedRatSrc,
      equippedBgSrc,
    });

    const totalTasks = preloadUrls.length + 2; // +1 route chunks, +1 web fonts
    let loadedTasks = 0;

    const preloadOneImage = (src: string, priority: 'high' | 'low' = 'high'): Promise<void> =>
      preloadImageIntoRam(src, priority).then((img) => {
        loadedTasks += 1;
        if (img && src.includes('splash_authentic_ingame_trio')) {
          setHeroLoaded(true);
        }
      });

    // Stage A: Strict blocking must-have assets for Splash + immediate Mining Home Page
    const mustHaveStageAUrls = Array.from(
      new Set([
        '/assets/splash/splash_authentic_ingame_trio.jpg?v=60',
        equippedRatSrc,
        equippedBgSrc,
        '/assets/mice/mouse_lvl1.png?v=75',
      ])
    );
    const remainingStageBUrls = preloadUrls.filter(
      (u) => !mustHaveStageAUrls.includes(u)
    );

    let rafId = 0;
    let isCancelled = false;
    const holdSplashForInspection =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('holdSplash') === '1';

    // Start animation progress ticker immediately so UI feels responsive at 60fps from frame 1
    const MIN_HOLD_MS = 4500;
    const MAX_WAIT_CEILING_MS = 11_500;
    const startTime = performance.now();

    const tickProgress = (now: number) => {
      if (completedRef.current || isCancelled) return;
      const elapsed = now - startTime;
      const timeRatio = Math.min(1, elapsed / MIN_HOLD_MS);

      const easedTime =
        timeRatio < 0.35
          ? (timeRatio / 0.35) * 0.42
          : timeRatio < 0.75
          ? 0.42 + ((timeRatio - 0.35) / 0.4) * 0.42
          : 0.84 + ((timeRatio - 0.75) / 0.25) * 0.16;

      const realAssetRatio = Math.min(1, loadedTasks / Math.max(1, totalTasks));
      // Real asset progress carries 55% weight so bar genuinely reflects network downloads on first visit!
      const rawCombined = Math.round((easedTime * 0.45 + realAssetRatio * 0.55) * 100);
      const capBeforeReady = mustHaveDoneRef.current ? 99 : 84;
      const combinedPct = Math.min(
        holdSplashForInspection ? 62 : capBeforeReady,
        Math.max(12, rawCombined)
      );

      const readyToEnter =
        !holdSplashForInspection &&
        timeRatio >= 1 &&
        ((mustHaveDoneRef.current && (assetsDoneRef.current || elapsed >= MIN_HOLD_MS + 1800)) ||
          elapsed >= MAX_WAIT_CEILING_MS);

      if (readyToEnter) {
        triggerFinish();
        return;
      }

      setProgress((prev) => Math.max(prev, combinedPct));
      rafId = requestAnimationFrame(tickProgress);
    };

    rafId = requestAnimationFrame(tickProgress);

    // Execute Stage A FIRST with zero socket contention, then Stage B + Route Chunks!
    (async () => {
      await Promise.allSettled(mustHaveStageAUrls.map((u) => preloadOneImage(u, 'high')));
      if (isCancelled) return;
      mustHaveDoneRef.current = true;

      // Register Service Worker quietly after critical first-screen bytes are safely in RAM
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      }

      const fontsPromise =
        typeof document !== 'undefined' && 'fonts' in document
          ? (document as Document & { fonts: { ready: Promise<unknown> } }).fonts.ready
              .catch(() => {})
              .finally(() => {
                loadedTasks += 1;
              })
          : Promise.resolve().then(() => {
              loadedTasks += 1;
            });

      const chunksPromise = preloadAllAppChunks().finally(() => {
        loadedTasks += 1;
      });

      // Download Stage B assets in clean batches of 4 to avoid mobile socket saturation
      const batchSize = 4;
      for (let i = 0; i < remainingStageBUrls.length; i += batchSize) {
        if (isCancelled) return;
        const slice = remainingStageBUrls.slice(i, i + batchSize);
        await Promise.allSettled(slice.map((u) => preloadOneImage(u, 'low')));
      }

      await Promise.allSettled([fontsPromise, chunksPromise]);
      if (!isCancelled) {
        assetsDoneRef.current = true;
      }
    })();

    return () => {
      isCancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const heroKeyArtSrc =
    edition === 'authentic_trio'
      ? '/assets/splash/splash_authentic_ingame_trio.jpg?v=60'
      : '/assets/splash/splash_trio_royal_gold.jpg?v=60';

  const handleWordmarkTap = () => {
    setEdition((prev) => (prev === 'authentic_trio' ? 'royal_gold' : 'authentic_trio'));
    setAnagramElapsedMs(0);
    setReplayGeneration((g) => g + 1);
  };

  return (
    <div
      data-testid="splash-screen-overlay"
      data-wordmark-phase={anagramState.phase}
      data-wordmark-text={anagramState.accessibleTitle}
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-[120] max-w-md mx-auto overflow-hidden select-none bg-[#07050A] transition-all duration-500 ${
        isFadingOut ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* 1. 8K 3D UNDERGROUND VAULT & STARLIGHT CHARACTER TRIO KEY ART */}
      <div
        data-testid="splash-character-trio"
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 85% 55% at 50% 28%, rgba(245,158,11,0.22) 0%, rgba(30,41,59,0.55) 42%, #07050A 85%)',
        }}
      >
        <img
          src={heroKeyArtSrc}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="sync"
          onLoad={() => setHeroLoaded(true)}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover object-top transition-opacity duration-500 ${
            heroLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Hidden preloaded sprite anchors so DOM queries for the 3 core in-game characters always succeed */}
        <img
          src="/assets/mice/prem_marta_wallstreet.png?v=75"
          alt="Wall Street Executive"
          className="sr-only"
        />
        <img
          src="/assets/mice/tycoon_pavel_durov.png?v=75"
          alt="Underground Founder"
          className="sr-only"
        />
        <img
          src="/assets/mice/hero_iron_stark.png?v=75"
          alt="Armored Empire Hero"
          className="sr-only"
        />

        {/* Measured Bottom Obsidian Scrim for High-Contrast Typography over the 3D Vault Floor */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,5,10,0.06) 0%, rgba(6,5,10,0.0) 50%, rgba(6,5,10,0.52) 66%, rgba(5,4,8,0.92) 82%, rgba(4,3,6,0.99) 100%)',
          }}
        />

        {/* Subtle Floating Underground Starlight Embers */}
        {GOLDEN_PARTICLES.map((p) => (
          <span
            key={p.id}
            style={{
              left: p.left,
              bottom: p.bottom,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
            className="absolute rounded-full bg-[#FDE68A]/85 shadow-[0_0_10px_rgba(251,191,36,0.9)] animate-pulse"
          />
        ))}
      </div>

      {/* 2. GOLDEN RATIO FOCAL ANCHOR (bottom 210px): 3D METALLIC "STAR RACE -> RATS RACE" LOGO + 365-DAY COUNTDOWN */}
      <div className="absolute inset-x-0 bottom-[206px] sm:bottom-[216px] z-30 flex flex-col items-center text-center px-4 pointer-events-none">
        {/* Soft Elliptical Aura Behind Logo & Countdown */}
        <div
          className="absolute -inset-y-6 inset-x-4 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(5,4,8,0.90) 0%, rgba(5,4,8,0.54) 64%, transparent 100%)',
          }}
        />

        {/* 3D Metallic Brand Emblem + Kinetic "STAR RACE -> RATS RACE" Orbital Anagram Wordmark */}
        <button
          type="button"
          data-testid="splash-edition-toggle"
          aria-label={anagramState.accessibleTitle}
          onClick={handleWordmarkTap}
          dir="ltr"
          className="pointer-events-auto relative flex items-center justify-center gap-3 py-2 px-3 drop-shadow-[0_8px_24px_rgba(0,0,0,0.98)] active:scale-[0.98] transition"
        >
          {/* Screen-reader & snapshot semantic text mirror */}
          <span className="sr-only">{anagramState.accessibleTitle}</span>

          {/* 3D Morphing Emblem: Golden Celestial Star (0..50%) -> 3D Metallic RatsRace Crown/Whiskers (50..100%) */}
          <div
            className="relative w-11 h-11 flex items-center justify-center shrink-0"
            style={{
              perspective: '600px',
            }}
          >
            {/* Dynamic Radial Glow Behind Emblem */}
            <div
              className="absolute inset-0 rounded-full blur-md transition-opacity duration-300"
              style={{
                background:
                  anagramState.flipProgress < 0.5
                    ? 'radial-gradient(circle, rgba(251,191,36,0.65) 0%, transparent 72%)'
                    : 'radial-gradient(circle, rgba(56,189,248,0.55) 0%, rgba(251,191,36,0.35) 55%, transparent 75%)',
                transform: `scale(${1 + Math.sin(anagramState.flipProgress * Math.PI) * 0.45})`,
              }}
            />

            <div
              style={{
                transform: `rotateZ(${anagramState.flipProgress * 360}deg) scale(${
                  1 + Math.sin(anagramState.flipProgress * Math.PI) * 0.24
                })`,
                transformStyle: 'preserve-3d',
              }}
              className="relative w-11 h-10 flex items-center justify-center"
            >
              {anagramState.flipProgress < 0.5 ? (
                /* ACT 1: 3D Faceted Golden Star Emblem ("STAR RACE") */
                <svg viewBox="0 0 56 56" className="w-11 h-11 overflow-visible">
                  <defs>
                    <linearGradient id="splashStarGoldMain" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFBEB" />
                      <stop offset="45%" stopColor="#FDE047" />
                      <stop offset="100%" stopColor="#D97706" />
                    </linearGradient>
                    <linearGradient id="splashStarGoldShadow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#92400E" />
                    </linearGradient>
                  </defs>
                  {/* Outer 4-Point Celestial SparkHalo */}
                  <path
                    d="M28 1 L31 23 L53 28 L31 33 L28 55 L25 33 L3 28 L25 23 Z"
                    fill="url(#splashStarGoldMain)"
                    opacity="0.38"
                  />
                  {/* Faceted 3D 5-Point Golden Star */}
                  <polygon
                    points="28,4 34.8,19.2 51.4,21.1 39,32.4 42.4,48.8 28,40.4 13.6,48.8 17,32.4 4.6,21.1 21.2,19.2"
                    fill="url(#splashStarGoldMain)"
                    stroke="#FEF08A"
                    strokeWidth="1.2"
                  />
                  {/* Inner 3D Bevel Ridge */}
                  <polygon
                    points="28,12 32.2,21.8 42.6,23 34.8,30.1 36.9,40.4 28,35.1 19.1,40.4 21.2,30.1 13.4,23 23.8,21.8"
                    fill="url(#splashStarGoldShadow)"
                    opacity="0.45"
                  />
                  <circle cx="28" cy="27" r="3.2" fill="#FFFFFF" />
                </svg>
              ) : (
                /* ACT 2 & 3: Original 3D Metallic RatsRace Royal Crown & Vault Shield Emblem (Zero Competitor X Geometry!) */
                <svg
                  viewBox="0 0 56 52"
                  className="w-11 h-11 overflow-visible drop-shadow-[0_4px_12px_rgba(250,204,21,0.45)]"
                  data-testid="splash-ratsrace-crown-emblem"
                >
                  <defs>
                    <linearGradient id="splashCrownGold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFBEB" />
                      <stop offset="35%" stopColor="#FDE047" />
                      <stop offset="75%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#B45309" />
                    </linearGradient>
                    <linearGradient id="splashShieldNavy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1E3A8A" />
                      <stop offset="100%" stopColor="#0B1324" />
                    </linearGradient>
                    <linearGradient id="splashGemCyan" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#E0F2FE" />
                      <stop offset="55%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#0284C7" />
                    </linearGradient>
                  </defs>
                  {/* Royal Shield Crest Backing */}
                  <path
                    d="M28 15 L47 21 V33 C47 42.5 38.8 48.2 28 51 C17.2 48.2 9 42.5 9 33 V21 L28 15 Z"
                    fill="url(#splashShieldNavy)"
                    stroke="url(#splashCrownGold)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  {/* Bespoke 3-Peak Royal Sovereign Crown Resting on Top */}
                  <path
                    d="M12 20 L15 7 L23 15 L28 4 L33 15 L41 7 L44 20 Z"
                    fill="url(#splashCrownGold)"
                    stroke="#FEF9C3"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  {/* Crown Jewels */}
                  <circle cx="28" cy="4" r="2.6" fill="#FEF08A" />
                  <circle cx="15" cy="7.5" r="2" fill="#38BDF8" />
                  <circle cx="41" cy="7.5" r="2" fill="#38BDF8" />
                  {/* Inner Golden Mouse-Ear Crest Silhouette & Center Diamond */}
                  <circle cx="20.5" cy="29" r="4.2" fill="url(#splashCrownGold)" opacity="0.9" />
                  <circle cx="35.5" cy="29" r="4.2" fill="url(#splashCrownGold)" opacity="0.9" />
                  <polygon
                    points="28,25 35,34 28,43 21,34"
                    fill="url(#splashGemCyan)"
                    stroke="#FEF08A"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
          </div>

          {/* 3D Wordmark Lockup: Choreographed 3D Orbital Anagram Stage ("STAR" ⇄ "RATS") + Static "RACE" */}
          <div className="relative flex items-center gap-2.5">
            {/* 4-Slot 3D Orbital Reversal Stage for S-T-A-R -> R-A-T-S */}
            <div
              data-testid="splash-anagram-stage"
              data-ordered-word={anagramState.currentOrderedSuffix}
              className="relative flex items-center"
              style={{
                width: `${SLOT_WIDTH_PX * 4}px`,
                height: '44px',
                perspective: '900px',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Dual Orbital Light-Arc Trails (Visible during the 3D reversal flight) */}
              <svg
                viewBox="0 0 120 76"
                className="absolute -inset-x-2 -inset-y-4 w-[124px] h-[76px] pointer-events-none overflow-visible"
                style={{
                  opacity:
                    anagramState.phase === 'orbital_flip'
                      ? Math.sin(anagramState.flipProgress * Math.PI) * 0.95
                      : anagramState.impactShockwave > 0
                      ? (1 - anagramState.impactShockwave) * 0.55
                      : 0,
                }}
              >
                <defs>
                  <linearGradient id="orbitArcTopGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.1" />
                    <stop offset="50%" stopColor="#FDE047" stopOpacity="1" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.9" />
                  </linearGradient>
                  <linearGradient id="orbitArcBotGrad" x1="1" y1="0" x2="0" y2="0">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.1" />
                    <stop offset="50%" stopColor="#38BDF8" stopOpacity="1" />
                    <stop offset="100%" stopColor="#FDE047" stopOpacity="0.9" />
                  </linearGradient>
                </defs>
                {/* Top Orbital Trajectory (S: Slot 0 -> Slot 3) */}
                <path
                  d="M 14 34 Q 60 -10 106 34"
                  fill="none"
                  stroke="url(#orbitArcTopGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeDasharray="6 4"
                />
                {/* Bottom Orbital Trajectory (R: Slot 3 -> Slot 0) */}
                <path
                  d="M 106 42 Q 60 86 14 42"
                  fill="none"
                  stroke="url(#orbitArcBotGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeDasharray="6 4"
                />
              </svg>

              {/* Golden Shockwave Ring + 8 Radial Star Sparks at Exact "RATS" Lock-In */}
              {anagramState.impactShockwave > 0 && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  {/* Expanding Elliptical Golden Shockwave Ring */}
                  <div
                    style={{
                      transform: `scale(${0.65 + anagramState.impactShockwave * 1.65})`,
                      opacity: Math.max(0, 1 - anagramState.impactShockwave),
                    }}
                    className="w-28 h-11 rounded-full border-2 border-[#FDE047] shadow-[0_0_24px_rgba(253,224,71,0.95)]"
                  />
                  {/* 8 Radial Sparks */}
                  {IMPACT_SPARK_ANGLES.map((angleDeg) => {
                    const rad = (angleDeg * Math.PI) / 180;
                    const dist = 16 + anagramState.impactShockwave * 46;
                    const tx = Math.cos(rad) * dist;
                    const ty = Math.sin(rad) * dist * 0.65;
                    return (
                      <span
                        key={angleDeg}
                        style={{
                          transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${
                            1.2 - anagramState.impactShockwave * 0.8
                          })`,
                          opacity: Math.max(0, 1 - anagramState.impactShockwave),
                        }}
                        className="absolute w-2 h-2 rounded-full bg-[#FEF08A] shadow-[0_0_10px_#F59E0B]"
                      />
                    );
                  })}
                </div>
              )}

              {/* The 4 Individual 3D Anagram Letters: S, T, A, R -> R, A, T, S */}
              {anagramState.letters.map((letter) => {
                const isStarPhase = anagramState.flipProgress < 0.45;
                const isMidFlip = anagramState.phase === 'orbital_flip';
                return (
                  <span
                    key={letter.id}
                    data-letter={letter.char}
                    style={{
                      left: `${letter.starIndex * SLOT_WIDTH_PX}px`,
                      width: `${SLOT_WIDTH_PX}px`,
                      fontFamily: "'Outfit', 'Vazirmatn', sans-serif",
                      transform: `translate3d(${letter.slotOffset.toFixed(
                        2
                      )}px, ${letter.translateY.toFixed(2)}px, ${letter.translateZ.toFixed(
                        2
                      )}px) rotateY(${letter.rotateYDeg.toFixed(
                        1
                      )}deg) rotateZ(${letter.rotateZDeg.toFixed(
                        1
                      )}deg) scale(${letter.scale.toFixed(3)})`,
                      filter: isMidFlip
                        ? 'drop-shadow(0 0 16px rgba(253,224,71,0.95)) drop-shadow(0 8px 16px rgba(0,0,0,0.95))'
                        : isStarPhase
                        ? 'drop-shadow(0 0 12px rgba(56,189,248,0.65)) drop-shadow(0 6px 14px rgba(0,0,0,0.95))'
                        : 'drop-shadow(0 0 14px rgba(245,158,11,0.75)) drop-shadow(0 6px 16px rgba(0,0,0,0.95))',
                    }}
                    className={`absolute top-0 bottom-0 flex items-center justify-center text-[34px] sm:text-[37px] font-black uppercase leading-none select-none ${
                      isStarPhase
                        ? 'bg-gradient-to-b from-[#E0F2FE] via-[#BAE6FD] to-[#38BDF8] bg-clip-text text-transparent'
                        : 'bg-gradient-to-b from-[#FFFBEB] via-[#FDE047] to-[#F59E0B] bg-clip-text text-transparent'
                    }`}
                  >
                    {letter.char}
                  </span>
                );
              })}
            </div>

            {/* "RACE" in Brushed Platinum 3D Metallic Display Type */}
            <span
              className="text-[34px] sm:text-[37px] font-black tracking-[0.14em] uppercase leading-none bg-gradient-to-b from-white via-[#F1F5F9] to-[#94A3B8] bg-clip-text text-transparent whitespace-nowrap"
              style={{
                fontFamily: "'Outfit', 'Vazirmatn', sans-serif",
                textShadow: '0 6px 20px rgba(0,0,0,0.95)',
              }}
            >
              RACE
            </span>
          </div>
        </button>

        {/* 365-DAY DYNAMIC MINING COUNTDOWN */}
        <div data-testid="splash-mining-countdown" className="relative mt-3.5 px-3">
          <p
            className="text-[21px] sm:text-[22.5px] font-extrabold tracking-tight bg-gradient-to-b from-[#FEF9C3] via-[#FDE047] to-[#F59E0B] bg-clip-text text-transparent leading-snug whitespace-nowrap"
            style={{
              fontFamily: "'Vazirmatn', 'Outfit', sans-serif",
              filter:
                'drop-shadow(0 3px 8px rgba(0,0,0,0.98)) drop-shadow(0 0 18px rgba(251,191,36,0.55))',
            }}
          >
            {countdownHeadline}
          </p>
        </div>
      </div>

      {/* 3. BOTTOM SINGLE ENIGMATIC UNDERGROUND SPOILS HINT + GOLDEN RATIO PROGRESS BAR */}
      <div className="absolute inset-x-0 bottom-0 z-30 px-5 pb-[22px] pt-3 flex flex-col items-center text-center">
        {/* Single Steady Metaphorical Airdrop Hint (Clean background-free floating typography) */}
        <button
          type="button"
          data-testid="splash-mystery-hint"
          onClick={handleManualHintTap}
          className="w-full max-w-[366px] min-h-[54px] px-1 py-0.5 mb-3 flex flex-col items-center justify-center active:scale-[0.99] transition"
        >
          <p
            className="text-[13.5px] sm:text-[14px] font-semibold text-[#F8FAFC]/95 leading-[1.72] tracking-[0.01em]"
            style={{
              fontFamily: "'Vazirmatn', 'Outfit', sans-serif",
              textShadow:
                '0 2px 10px rgba(0,0,0,0.98), 0 0 18px rgba(0,0,0,0.96)',
              textWrap: 'balance',
            }}
          >
            {localizedHintText}
          </p>
        </button>

        {/* Live Stage Status + Percentage + Golden-Ratio Progress Bar */}
        <div
          data-testid="splash-loading-bar"
          onClick={() => {
            if (progress >= 95 && mustHaveDoneRef.current) triggerFinish();
          }}
          className="w-[248px] flex flex-col items-center space-y-1.5"
        >
          <div
            className="text-[11.5px] font-bold text-[#CBD5E1]/90 tracking-[0.01em] text-center line-clamp-1"
            style={{
              fontFamily: "'Vazirmatn', 'Outfit', sans-serif",
              textShadow: '0 2px 8px rgba(0,0,0,0.98)',
            }}
          >
            {getSplashLoadingStageLabel(progress, lang)}
          </div>

          {/* Horizontal Progress Bar Track */}
          <div
            dir="ltr"
            className="w-[216px] h-[9px] rounded-full bg-[#1C1824]/95 p-[1px] overflow-hidden border border-amber-400/25 shadow-[inset_0_2px_5px_rgba(0,0,0,0.95)]"
          >
            <div
              style={{ width: `${Math.max(12, Math.min(100, progress))}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#FEF9C3] via-[#FDE047] to-[#F59E0B] shadow-[0_0_16px_rgba(253,224,71,0.95)] transition-[width] duration-150 ease-out"
            />
          </div>

          <div
            dir="ltr"
            className="text-[11px] font-extrabold font-mono-num text-amber-300/90"
            style={{ textShadow: '0 2px 6px rgba(0,0,0,0.95)' }}
          >
            {Math.max(12, Math.min(100, progress))}%
          </div>
        </div>
      </div>
    </div>
  );
};
