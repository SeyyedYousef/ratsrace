import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { getTranslation } from '../shared/i18n/dictionaries';
import {
  computeTapComboState,
  evaluateVariableMysteryDrop,
} from '../shared/lib/gamificationRetentionEngine';
import {
  LEVEL_SPECS,
  SKINS_CATALOG,
} from '../shared/config/gameData';
import {
  TRADER_BACKGROUNDS_CATALOG,
  buildTraderBackgroundSvgString,
} from '../shared/config/traderAvatarsCatalog';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { calculateRebirthMultiplier } from '../shared/lib/economyEngine';
import {
  appendDecodedMorseChar,
  classifyMorsePressDuration,
  decodeMorseSequenceToCharWithFallback,
  formatMorseVisualGlyphs,
  getDailyMorseCipher,
  isValidMorsePrefixWord,
  matchCompletedMorseWord,
  MORSE_DASH_THRESHOLD_MS,
  MORSE_LETTER_LOCK_PAUSE_MS,
  MORSE_SESSION_DURATION_SECONDS,
  MORSE_WORD_INACTIVITY_RESET_MS,
} from '../shared/lib/morseCipherEngine';
import { GoldCoinIcon } from '../widgets/HeaderStatsWidget';

interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  isCrit?: boolean;
}

interface TapLightBurst {
  id: number;
  primaryColor: string;
  secondaryColor: string;
}

const STUDIO_BACKLIGHT_PALETTE: [string, string][] = [
  ['#FACC15', '#EAB308'], // Warm Studio Gold / Yellow
  ['#00F5D4', '#06B6D4'], // Electric Cyan / Turquoise
  ['#4ADE80', '#10B981'], // Neon Lime / Emerald
  ['#FB923C', '#F97316'], // Vibrant Sunset Orange
  ['#F472B6', '#EC4899'], // Hot Magenta / Pink
  ['#60A5FA', '#6366F1'], // Cyber Blue / Indigo
];

interface Props {
  onOpenCandlePuzzle: () => void;
  onOpenBoostModal: () => void;
  onOpenDailyStreak: () => void;
  onOpenStarsStore: () => void;
  onOpenAccountScanner: () => void;
}

export const MiningHomePage: React.FC<Props> = ({
  onOpenBoostModal,
}) => {
  const {
    balanceCheese,
    characterLevel,
    previewLevelOverride,
    customLevelVisuals,
    customStoreSkins,
    energyCurrent,
    energyMax,
    turboActiveUntil,
    morseModeActive,
    botOwnerConfig,
    claimMorseReward,
    tapRat,
    tapBonusPower,
    rebirthCount,
    equippedSkin,
    equippedBackground,
    lang,
    soundEnabled,
    hapticsEnabled,
    addToast,
  } = useGameStore();
  const t = getTranslation(lang);
  const { profitPerHour } = useGameStore();

  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [lightBursts, setLightBursts] = useState<TapLightBurst[]>([]);
  const [morseSequence, setMorseSequence] = useState('');
  const [decodedLetters, setDecodedLetters] = useState('');
  const [morseWordSolvedFlash, setMorseWordSolvedFlash] = useState(false);
  const [morseTimeoutResetFlash, setMorseTimeoutResetFlash] = useState(false);
  const [isHoldingDash, setIsHoldingDash] = useState(false);
  const [morseSecondsLeft, setMorseSecondsLeft] = useState<number>(MORSE_SESSION_DURATION_SECONDS);

  const [ratScale, setRatScale] = useState(1);
  const [, setPumpIntensity] = useState(0);
  const [showTapHud, setShowTapHud] = useState(false);
  const [balancePop, setBalancePop] = useState(false);

  const prevBalanceFloorRef = useRef<number>(Math.floor(balanceCheese));
  const pointerDownTimeRef = useRef<number>(0);
  const morseSequenceRef = useRef<string>('');
  const decodedLettersRef = useRef<string>('');

  const holdDashTimerRef = useRef<number | null>(null);
  const letterLockTimeoutRef = useRef<number | null>(null);
  const wordInactivityTimeoutRef = useRef<number | null>(null);
  const hudHideTimeoutRef = useRef<number | null>(null);
  const colorIndexRef = useRef<number>(0);
  const tapComboCountRef = useRef<number>(0);

  const effectiveMorseOverride =
    botOwnerConfig?.dailyMorseWord &&
    botOwnerConfig.dailyMorseWord !== 'AUTO' &&
    botOwnerConfig.dailyMorseWord !== 'FOMO'
      ? botOwnerConfig.dailyMorseWord
      : null;

  const todayCipher = useMemo(
    () =>
      getDailyMorseCipher(
        Date.now(),
        effectiveMorseOverride,
        characterLevel,
        profitPerHour
      ),
    [effectiveMorseOverride, characterLevel, profitPerHour]
  );

  useEffect(() => {
    const curFloor = Math.floor(balanceCheese);
    if (curFloor > prevBalanceFloorRef.current) {
      prevBalanceFloorRef.current = curFloor;
      setBalancePop(true);
      const t = window.setTimeout(() => setBalancePop(false), 140);
      return () => window.clearTimeout(t);
    }
    prevBalanceFloorRef.current = curFloor;
  }, [balanceCheese]);

  // Progressive cumulative scale physics refs
  const targetPumpRef = useRef<number>(0);
  const currentPumpRef = useRef<number>(0);
  const impulseBounceRef = useRef<number>(0);
  const lastTapTimeRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  const startPhysicsLoopIfNeeded = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const updatePhysics = () => {
      const now = Date.now();
      const timeSinceTap = now - lastTapTimeRef.current;

      if (timeSinceTap > 140 && targetPumpRef.current > 0) {
        targetPumpRef.current = Math.max(0, targetPumpRef.current - 0.022);
      }

      impulseBounceRef.current *= 0.8;
      if (impulseBounceRef.current < 0.001) {
        impulseBounceRef.current = 0;
      }

      const diff = targetPumpRef.current - currentPumpRef.current;
      currentPumpRef.current += diff * 0.22;
      if (currentPumpRef.current < 0.002 && targetPumpRef.current === 0) {
        currentPumpRef.current = 0;
      }

      const nextScale = 1 + currentPumpRef.current * 0.45 + impulseBounceRef.current;
      setRatScale((prev) => (Math.abs(prev - nextScale) > 0.002 ? nextScale : prev));
      setPumpIntensity((prev) =>
        Math.abs(prev - currentPumpRef.current) > 0.01 ? currentPumpRef.current : prev
      );

      if (
        targetPumpRef.current === 0 &&
        currentPumpRef.current === 0 &&
        impulseBounceRef.current === 0
      ) {
        rafIdRef.current = null;
        return;
      }

      rafIdRef.current = requestAnimationFrame(updatePhysics);
    };

    rafIdRef.current = requestAnimationFrame(updatePhysics);
  }, []);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (holdDashTimerRef.current !== null) window.clearTimeout(holdDashTimerRef.current);
      if (letterLockTimeoutRef.current !== null) window.clearTimeout(letterLockTimeoutRef.current);
      if (wordInactivityTimeoutRef.current !== null) window.clearTimeout(wordInactivityTimeoutRef.current);
      if (hudHideTimeoutRef.current !== null) window.clearTimeout(hudHideTimeoutRef.current);
    };
  }, []);

  // Reset Morse buffers when Morse mode is turned off, and run 30-second auto-exit timer when Morse mode is active
  useEffect(() => {
    if (!morseModeActive) {
      if (letterLockTimeoutRef.current !== null) {
        window.clearTimeout(letterLockTimeoutRef.current);
        letterLockTimeoutRef.current = null;
      }
      if (wordInactivityTimeoutRef.current !== null) {
        window.clearTimeout(wordInactivityTimeoutRef.current);
        wordInactivityTimeoutRef.current = null;
      }
      if (!morseWordSolvedFlash) {
        morseSequenceRef.current = '';
        decodedLettersRef.current = '';
        setMorseSequence('');
        setDecodedLetters('');
      }
      setMorseSecondsLeft(MORSE_SESSION_DURATION_SECONDS);
      return;
    }

    // Start fresh 30-second session
    morseSequenceRef.current = '';
    decodedLettersRef.current = '';
    setMorseSequence('');
    setDecodedLetters('');
    setMorseSecondsLeft(MORSE_SESSION_DURATION_SECONDS);

    const intervalId = window.setInterval(() => {
      setMorseSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [morseModeActive]);

  // Auto-exit Morse mode when the 60-second (1-minute) timer reaches 0 (no chance limit penalty)
  useEffect(() => {
    if (morseModeActive && morseSecondsLeft === 0 && !morseWordSolvedFlash) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      morseSequenceRef.current = '';
      decodedLettersRef.current = '';
      setMorseSequence('');
      setDecodedLetters('');
      useGameStore.setState({ morseModeActive: false });
      addToast(
        '⏱️ مهلت ۱ دقیقه‌ای (۶۰ ثانیه) کد مورس تمام شد!',
        'هر زمان خواستید دوباره از بخش ماموریت‌ها وارد شوید و امتحان کنید.',
        'warning'
      );
    }
  }, [morseModeActive, morseSecondsLeft, morseWordSolvedFlash, soundEnabled, hapticsEnabled, addToast]);

  const triggerTapHud = () => {
    setShowTapHud(true);
    if (hudHideTimeoutRef.current) {
      window.clearTimeout(hudHideTimeoutRef.current);
    }
    hudHideTimeoutRef.current = window.setTimeout(() => {
      setShowTapHud(false);
    }, 3500);
  };

  const handleExitMorseMode = (e?: React.MouseEvent | React.PointerEvent) => {
    if (e) e.stopPropagation();
    if (holdDashTimerRef.current !== null) {
      window.clearTimeout(holdDashTimerRef.current);
      holdDashTimerRef.current = null;
    }
    if (letterLockTimeoutRef.current !== null) {
      window.clearTimeout(letterLockTimeoutRef.current);
      letterLockTimeoutRef.current = null;
    }
    if (wordInactivityTimeoutRef.current !== null) {
      window.clearTimeout(wordInactivityTimeoutRef.current);
      wordInactivityTimeoutRef.current = null;
    }
    setIsHoldingDash(false);
    morseSequenceRef.current = '';
    decodedLettersRef.current = '';
    setMorseSequence('');
    setDecodedLetters('');
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    useGameStore.setState({ morseModeActive: false });
  };

  const triggerProgressiveGrowthAndBacklight = (forceCrimson: boolean = false) => {
    lastTapTimeRef.current = Date.now();
    targetPumpRef.current = Math.min(1.0, targetPumpRef.current + 0.2);
    impulseBounceRef.current = 0.035;
    startPhysicsLoopIfNeeded();

    const [primaryColor, secondaryColor] = forceCrimson
      ? ['#EF4444', '#F59E0B']
      : STUDIO_BACKLIGHT_PALETTE[colorIndexRef.current % STUDIO_BACKLIGHT_PALETTE.length];
    colorIndexRef.current += 1;
    const burstId = Date.now() + Math.random();

    setLightBursts((prev) => [
      ...prev.slice(-2),
      { id: burstId, primaryColor, secondaryColor },
    ]);
    window.setTimeout(() => {
      setLightBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 420);
  };

  const spawnFloatingPopup = (text: string, x: number, y: number, isCrit: boolean = false) => {
    const id = Date.now() + Math.random();
    setPopups((prev) => [...prev.slice(-24), { id, x, y, text, isCrit }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 950);
  };

  const scheduleWordInactivityReset = useCallback(() => {
    if (wordInactivityTimeoutRef.current !== null) {
      window.clearTimeout(wordInactivityTimeoutRef.current);
    }
    wordInactivityTimeoutRef.current = window.setTimeout(() => {
      if (decodedLettersRef.current.length > 0 || morseSequenceRef.current.length > 0) {
        playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
        setMorseTimeoutResetFlash(true);
        window.setTimeout(() => {
          morseSequenceRef.current = '';
          decodedLettersRef.current = '';
          setMorseSequence('');
          setDecodedLetters('');
          setMorseTimeoutResetFlash(false);
        }, 380);
      }
    }, MORSE_WORD_INACTIVITY_RESET_MS);
  }, [soundEnabled, hapticsEnabled]);

  const recordMorseSignal = (
    symbol: '.' | '-',
    x: number,
    y: number
  ) => {
    playSoundAndHaptic(
      symbol === '-' ? 'morse_dash' : 'morse_dot',
      soundEnabled,
      hapticsEnabled
    );

    spawnFloatingPopup(
      symbol === '-' ? '▬' : '●',
      x,
      y,
      symbol === '-'
    );

    const nextSeq = (morseSequenceRef.current + symbol).slice(0, 6);
    morseSequenceRef.current = nextSeq;
    setMorseSequence(nextSeq);
    setMorseTimeoutResetFlash(false);

    // Reset the 4.5s inactivity timer on every signal
    scheduleWordInactivityReset();

    // Schedule letter lock-in after 780ms pause
    if (letterLockTimeoutRef.current !== null) {
      window.clearTimeout(letterLockTimeoutRef.current);
    }

    letterLockTimeoutRef.current = window.setTimeout(() => {
      const char = decodeMorseSequenceToCharWithFallback(morseSequenceRef.current);
      morseSequenceRef.current = '';
      setMorseSequence('');

      if (!char) {
        return;
      }

      // ALWAYS display the letter the user entered (even if it is wrong!)
      const nextWord = appendDecodedMorseChar(
        decodedLettersRef.current,
        char,
        todayCipher.word
      );
      decodedLettersRef.current = nextWord;
      setDecodedLetters(nextWord);
      setMorseTimeoutResetFlash(false);

      const isPrefixValid = isValidMorsePrefixWord(nextWord, todayCipher.word);
      spawnFloatingPopup(char, 195, 215, isPrefixValid);

      // Check if the completed word matches today's secret cipher word
      const matchedWord = matchCompletedMorseWord(nextWord, todayCipher.word);
      if (matchedWord) {
        if (wordInactivityTimeoutRef.current !== null) {
          window.clearTimeout(wordInactivityTimeoutRef.current);
          wordInactivityTimeoutRef.current = null;
        }
        decodedLettersRef.current = matchedWord;
        setDecodedLetters(matchedWord);
        setMorseWordSolvedFlash(true);
        const claimed = claimMorseReward(
          matchedWord,
          todayCipher.rewardCheese,
          todayCipher.rewardKeys
        );
        playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);

        spawnFloatingPopup(
          `+${todayCipher.rewardCheese.toLocaleString('en-US')}`,
          190,
          240,
          true
        );

        addToast(
          lang === 'fa'
            ? `🎉 کد مورس ${matchedWord} رمزگشایی شد!`
            : `🎉 Morse Cipher ${matchedWord} Solved!`,
          claimed
            ? `+${todayCipher.rewardCheese.toLocaleString('en-US')} 🪙 & +${todayCipher.rewardKeys} 🔑`
            : lang === 'fa'
              ? 'پاداش امروز قبلاً دریافت شده است'
              : 'Already claimed today',
          'levelup'
        );

        window.setTimeout(() => {
          decodedLettersRef.current = '';
          morseSequenceRef.current = '';
          setDecodedLetters('');
          setMorseSequence('');
          setMorseWordSolvedFlash(false);
        }, 1600);
        return;
      }

      if (isPrefixValid) {
        playSoundAndHaptic('success', soundEnabled, hapticsEnabled);
      } else {
        playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      }

      // Keep the entered letter(s) visible on screen and reset only after inactivity pause
      scheduleWordInactivityReset();
    }, MORSE_LETTER_LOCK_PAUSE_MS);
  };

  const activeLevelNum = previewLevelOverride ?? characterLevel;
  const activeLevelSpec = LEVEL_SPECS.find((l) => l.level === activeLevelNum) || LEVEL_SPECS[0];
  const isTurbo = Date.now() < turboActiveUntil;
  const rebirthMult = calculateRebirthMultiplier(rebirthCount);
  const effectiveTap = Math.round((activeLevelSpec.baseTap + tapBonusPower) * rebirthMult);
  const energyPct = Math.max(0, Math.min(100, (energyCurrent / energyMax) * 100));

  const customStoreEquipped =
    previewLevelOverride === null
      ? customStoreSkins.find((s) => s.id === equippedSkin)
      : undefined;
  const customLvl = customLevelVisuals[activeLevelNum];
  const skinSpec = SKINS_CATALOG.find((s) => s.id === equippedSkin);
  const selectedBgSpec =
    previewLevelOverride === null && equippedBackground && equippedBackground !== 'level_default'
      ? TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === equippedBackground)
      : undefined;

  const rawBgLayerSrc =
    customStoreEquipped?.bgImage ||
    customLvl?.bgImage ||
    (selectedBgSpec ? buildTraderBackgroundSvgString(selectedBgSpec) : undefined) ||
    activeLevelSpec.bgImage;
  const bgLayerSrc = rawBgLayerSrc.startsWith('/assets/backgrounds/')
    ? `${rawBgLayerSrc}?v=55`
    : rawBgLayerSrc;

  const rawRatLayerSrc =
    customStoreEquipped?.ratImage ||
    customLvl?.ratImage ||
    (previewLevelOverride === null && equippedSkin !== 'default_rat' && skinSpec
      ? skinSpec.cutoutImage
      : activeLevelSpec.ratImage);
  const ratLayerSrc = rawRatLayerSrc.startsWith('/assets/mice/')
    ? `${rawRatLayerSrc}?v=75`
    : rawRatLayerSrc;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const now = Date.now();
    pointerDownTimeRef.current = now;
    triggerTapHud();

    // Exclusive Morse Mode check: ONLY active when entered via the Quests Morse task card
    if (morseModeActive) {
      // Clear letter-lock and word-inactivity timers as soon as the finger touches down
      // so holding a Dash (▬) never causes the previous signal to lock in mid-press!
      if (letterLockTimeoutRef.current !== null) {
        window.clearTimeout(letterLockTimeoutRef.current);
        letterLockTimeoutRef.current = null;
      }
      if (wordInactivityTimeoutRef.current !== null) {
        window.clearTimeout(wordInactivityTimeoutRef.current);
        wordInactivityTimeoutRef.current = null;
      }
      if (holdDashTimerRef.current !== null) {
        window.clearTimeout(holdDashTimerRef.current);
      }
      holdDashTimerRef.current = window.setTimeout(() => {
        setIsHoldingDash(true);
      }, MORSE_DASH_THRESHOLD_MS);

      triggerProgressiveGrowthAndBacklight(true);
      return;
    }

    // Normal Mining Tap on PointerDown (never switches to Morse mode)
    const prevTapTimestamp = lastTapTimeRef.current;
    triggerProgressiveGrowthAndBacklight(false);
    const res = tapRat();
    if (!res) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const liveCombo = computeTapComboState(
      tapComboCountRef.current,
      prevTapTimestamp,
      now
    );
    tapComboCountRef.current = liveCombo.comboCount;

    const mysteryDrop = evaluateVariableMysteryDrop(
      liveCombo.comboCount,
      effectiveTap,
      profitPerHour,
      characterLevel
    );

    const comboBonusCoins =
      liveCombo.multiplier > 1
        ? Math.max(1, Math.round(res.added * (liveCombo.multiplier - 1)))
        : 0;
    const totalExtraBonus = comboBonusCoins + (mysteryDrop.triggered ? mysteryDrop.bonusCoins : 0);

    if (totalExtraBonus > 0) {
      useGameStore.setState((st) => ({
        balanceCheese: st.balanceCheese + totalExtraBonus,
        lifetimeMinedCheese: st.lifetimeMinedCheese + totalExtraBonus,
      }));
    }

    const isCrit =
      res.isTurbo ||
      mysteryDrop.triggered ||
      liveCombo.multiplier >= 1.5 ||
      (tapComboCountRef.current % 4 === 0 && targetPumpRef.current > 0.35);
    const displayAmount = res.added + totalExtraBonus;

    spawnFloatingPopup(`+${displayAmount}`, x, y, isCrit);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (holdDashTimerRef.current !== null) {
      window.clearTimeout(holdDashTimerRef.current);
      holdDashTimerRef.current = null;
    }
    setIsHoldingDash(false);

    if (!morseModeActive) {
      pointerDownTimeRef.current = 0;
      return;
    }

    if (pointerDownTimeRef.current <= 0) {
      return;
    }

    const now = Date.now();
    const duration = Math.max(0, now - pointerDownTimeRef.current);
    pointerDownTimeRef.current = 0;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const symbol = classifyMorsePressDuration(duration);
    recordMorseSignal(symbol, x, y);
  };

  const handlePointerCancel = () => {
    if (holdDashTimerRef.current !== null) {
      window.clearTimeout(holdDashTimerRef.current);
      holdDashTimerRef.current = null;
    }
    setIsHoldingDash(false);

    if (morseModeActive && pointerDownTimeRef.current > 0) {
      const duration = Math.max(0, Date.now() - pointerDownTimeRef.current);
      pointerDownTimeRef.current = 0;
      const symbol = classifyMorsePressDuration(duration);
      recordMorseSignal(symbol, 195, 320);
    }
  };

  const activeBurst = lightBursts.length > 0 ? lightBursts[lightBursts.length - 1] : null;
  const isCrimsonStage = morseModeActive || morseWordSolvedFlash;

  return (
    <div className="relative flex flex-col h-[calc(100vh-68px)] overflow-hidden bg-[#090F16]">
      {/* FULL-SCREEN INTERACTIVE MINING STAGE */}
      <div
        data-testid="rat-tap-stage"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          touchAction: 'none',
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
        }}
        className="relative flex-1 h-full w-full overflow-hidden cursor-pointer select-none"
      >
        {/* LAYER 1 (z-0): STATIC LEVEL / CUSTOM BACKGROUND IMAGE (LCP Optimized: fetchPriority="high", width/height, responsive srcSet) */}
        <img
          data-testid="mining-bg-layer"
          src={bgLayerSrc}
          srcSet={`${bgLayerSrc} 1x, ${bgLayerSrc} 2x`}
          sizes="100vw"
          width={720}
          height={1280}
          alt={`${activeLevelSpec.title_fa} Background`}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          draggable={false}
          style={{ width: '100%', height: '100%' }}
          className="absolute inset-0 z-0 w-full h-full object-cover object-bottom pointer-events-none select-none"
        />

        <div className="absolute inset-x-0 top-0 z-0 h-24 bg-gradient-to-b from-black/35 via-transparent to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 z-0 h-20 bg-gradient-to-t from-[#090F16]/65 via-[#090F16]/20 to-transparent pointer-events-none" />

        {/* HAMSTER KOMBAT / NOTCOIN CRIMSON RING WHEN MORSE IS ACTIVE */}
        {isCrimsonStage && (
          <div
            data-testid="morse-crimson-ring"
            style={{
              top: '57%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-10 pointer-events-none flex items-center justify-center"
          >
            <div
              className={`w-[255px] h-[255px] sm:w-[285px] sm:h-[285px] rounded-full border-[2.5px] transition-opacity duration-150 ${
                morseWordSolvedFlash
                  ? 'border-emerald-400/90 bg-emerald-500/20'
                  : isHoldingDash
                    ? 'border-amber-400/90 bg-amber-500/20'
                    : 'border-red-500/60 bg-red-950/25'
              }`}
            />
          </div>
        )}

        {/* LAYER 2 (z-10): TIGHT, SUBTLE BACKLIGHT TUCKED BEHIND THE RAT'S TORSO */}
        <div
          data-testid="rat-backlight-layer"
          className="absolute inset-0 z-10 pointer-events-none overflow-hidden"
        >
          {lightBursts.map((burst) => (
            <div
              key={burst.id}
              style={{
                top: '58%',
                left: '50%',
                transform: `translate(-50%, -50%) scale(${ratScale})`,
                background: `radial-gradient(circle, ${burst.primaryColor} 0%, ${burst.secondaryColor} 48%, transparent 72%)`,
              }}
              className="absolute w-[185px] h-[230px] rounded-full opacity-60 blur-[22px] transition-opacity duration-200 will-change-transform"
            />
          ))}
        </div>

        {/* LAYER 2.5 (z-15): SOFT, NATURAL ELLIPTICAL FLOOR CONTACT SHADOW BENEATH SHOES */}
        <div
          data-testid="rat-floor-contact-shadow"
          style={{
            bottom: '4.6%',
            left: '50%',
            transform: `translateX(-50%) scale(${ratScale})`,
          }}
          className="absolute z-15 pointer-events-none select-none flex items-center justify-center will-change-transform"
        >
          {/* Wide soft ambient floor shadow */}
          <div
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.22) 52%, rgba(0,0,0,0) 78%)',
            }}
            className="w-[240px] sm:w-[268px] h-[38px] rounded-[100%] blur-[7px]"
          />
          {/* Mid-range soft shoe shadow */}
          <div
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.28) 58%, rgba(0,0,0,0) 82%)',
            }}
            className="absolute w-[164px] sm:w-[184px] h-[20px] rounded-[100%] blur-[3.5px]"
          />
          {/* Tight sole contact occlusion */}
          <div
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0) 85%)',
            }}
            className="absolute w-[114px] sm:w-[128px] h-[10px] rounded-[100%] blur-[1.5px]"
          />
        </div>

        {/* LAYER 3 (z-20): TRANSPARENT 3D LOTTIE CRYPTO MOUSE IMAGE (LCP Hero Image) */}
        <img
          data-testid="mining-rat-layer"
          src={ratLayerSrc}
          srcSet={`${ratLayerSrc} 1x, ${ratLayerSrc} 2x`}
          sizes="100vw"
          width={600}
          height={800}
          alt={customLvl?.titleFa || activeLevelSpec.title_fa}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            transform: `scale(${ratScale})`,
            transformOrigin: '50% 88%',
            filter: activeBurst
              ? `drop-shadow(0 0 18px ${activeBurst.primaryColor}AA)`
              : 'none',
          }}
          className="absolute inset-0 z-20 w-full h-full object-contain object-bottom pb-[6%] pt-[6%] will-change-transform pointer-events-none select-none"
        />

        {/* TOP OVERLAY (z-30): Giant 3D Gold Coin + Total Balance + Pure Decoded Morse Letters */}
        <div className="absolute top-[72px] left-0 right-0 z-30 px-4 pointer-events-none">
          <div
            data-testid="live-cheese-balance"
            dir="ltr"
            className={`flex items-center justify-center gap-2.5 transition-transform duration-150 ${
              balancePop
                ? 'scale-105 drop-shadow-[0_0_20px_rgba(250,204,21,0.75)]'
                : 'scale-100 drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]'
            }`}
          >
            <span data-testid="live-cheese-coin-icon" className="inline-flex items-center justify-center">
              <GoldCoinIcon className="w-8 h-8 sm:w-9 sm:h-9" />
            </span>
            <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono-num tracking-tight">
              {Math.floor(balanceCheese).toLocaleString('en-US')}
            </span>
          </div>

          {/* PURE BACKGROUND-FREE MORSE GUIDANCE & LETTERS (بدون پس‌زمینه و بدون نوشتن سوال) */}
          {(morseModeActive || morseWordSolvedFlash) && (
            <div
              dir="rtl"
              data-testid="morse-stage-hud"
              className="mt-2.5 flex flex-col items-center justify-center gap-1.5 bg-transparent border-none shadow-none pointer-events-none select-none"
            >
              {/* Pure Floating Guidance Text + 30s Timer + Chances (Zero Background Box) */}
              <div
                data-testid="morse-floating-guidance"
                className="flex items-center justify-center flex-wrap gap-2 text-[12px] sm:text-[13px] font-black text-white/95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
              >
                <span>{t.morse_short_tap_hint}</span>
                <span className="text-amber-400">•</span>
                <span>{t.morse_long_hold_hint}</span>
                <span
                  dir="ltr"
                  data-testid="morse-countdown-timer"
                  className={`font-mono-num text-[12.5px] font-black ${
                    morseSecondsLeft <= 8 ? 'text-red-400 animate-pulse' : 'text-amber-300'
                  }`}
                >
                  ({morseSecondsLeft}s)
                </span>
              </div>

              {/* Explicit Clickable Exit Button for Morse Cipher Mode */}
              {morseModeActive && !morseWordSolvedFlash && (
                <button
                  type="button"
                  data-testid="exit-morse-mode-btn"
                  onPointerDown={(e) => e.stopPropagation()}
                  onPointerUp={(e) => e.stopPropagation()}
                  onClick={handleExitMorseMode}
                  className="pointer-events-auto mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-600/90 hover:bg-rose-500 active:scale-95 border border-rose-300/45 text-[11.5px] font-black text-white shadow-[0_4px_14px_rgba(225,29,72,0.45)] transition"
                >
                  <span>✕</span>
                  <span>{lang === 'fa' ? 'خروج از کد مورس' : 'Exit Morse Mode'}</span>
                </button>
              )}

              {/* Pure Floating Decoded Letters + Live Signals (Zero Background Box) */}
              <div
                dir="ltr"
                data-testid="morse-decoded-letters"
                className="flex flex-col items-center justify-center gap-1 min-h-[40px]"
              >
                {decodedLetters.length > 0 && (
                  <div
                    className={`flex items-center justify-center gap-3 transition-all duration-200 ${
                      morseWordSolvedFlash
                        ? 'scale-110'
                        : morseTimeoutResetFlash
                          ? 'scale-95'
                          : 'scale-100'
                    }`}
                  >
                    {decodedLetters.split('').map((ch, idx) => {
                      const expectedChar = todayCipher.word.toUpperCase()[idx];
                      const isCharMatch = expectedChar === ch.toUpperCase();
                      return (
                        <span
                          key={`${ch}_${idx}`}
                          data-testid={`morse-decoded-char-${idx}`}
                          className={`font-mono-num text-[28px] sm:text-[32px] font-black tracking-widest transition-all duration-150 ${
                            morseWordSolvedFlash
                              ? 'text-emerald-300 drop-shadow-[0_3px_14px_rgba(16,185,129,0.95)]'
                              : isCharMatch
                                ? 'text-amber-300 drop-shadow-[0_3px_12px_rgba(0,0,0,0.98)]'
                                : 'text-rose-400 drop-shadow-[0_3px_12px_rgba(244,63,94,0.95)]'
                          }`}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </div>
                )}

                {morseSequence.length > 0 && (
                  <div
                    data-testid="morse-live-sequence"
                    className="text-amber-300 font-mono-num text-[15px] font-black tracking-[0.25em] drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)]"
                  >
                    {formatMorseVisualGlyphs(morseSequence)}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* LOCKED BOTTOM HUD (z-30): Hidden while idle, appears smoothly when user taps! */}
        <div
          data-testid="mining-bottom-hud"
          dir="ltr"
          className={`absolute bottom-3.5 left-0 right-0 z-30 px-5 flex items-end justify-between transition-all duration-300 pointer-events-none ${
            showTapHud ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onOpenBoostModal();
            }}
            className={`${
              showTapHud ? 'pointer-events-auto' : 'pointer-events-none'
            } flex flex-col items-center group active:scale-95 transition select-none`}
          >
            <div className="w-[12px] h-[3.5px] rounded-t-[2px] bg-[#CBD5E1]/75 mb-[1px]" />
            <div className="relative w-[30px] h-[44px] rounded-[7px] border-[1.8px] border-[#CBD5E1]/75 bg-[#64748B]/40 backdrop-blur-md overflow-hidden flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.5)]">
              <div
                className="absolute inset-[2px] rounded-[4.5px] bg-gradient-to-t from-[#F59E0B] via-[#FACC15] to-[#FDE047] origin-bottom transition-transform duration-150 will-change-transform"
                style={{
                  transform: `scaleY(${Math.max(0, Math.min(1, energyPct / 100))})`,
                }}
              />
              <svg
                viewBox="0 0 24 24"
                className="relative z-10 w-[16px] h-[16px] drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.65)]"
                fill="none"
              >
                <path
                  d="M13.5 2.5L5.5 13.5H12L10.5 21.5L18.5 10.5H12L13.5 2.5Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>
            <div className="mt-1.5 text-[15px] font-black font-mono-num text-white leading-none tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
              {Math.floor(energyCurrent).toLocaleString('en-US')}
            </div>
          </button>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onOpenBoostModal();
            }}
            className={`${
              showTapHud ? 'pointer-events-auto' : 'pointer-events-none'
            } text-right active:scale-95 transition select-none pb-0.5`}
          >
            <div className="flex items-center justify-end gap-1.5">
              <GoldCoinIcon className="w-5 h-5" withUpArrow />
              <span className="text-[19px] font-black font-mono-num text-white leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                +{isTurbo ? effectiveTap * 5 : effectiveTap}
              </span>
            </div>
            <div
              dir="rtl"
              className="text-[12px] text-[#CBD5E1] font-bold mt-1 leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]"
            >
              {t.tap_per_click_label}
            </div>
          </button>
        </div>

        {/* FLOATING COIN / MORSE SIGNAL NUMBERS OVERLAY (z-40) */}
        <div
          data-testid="tap-popups-layer"
          className="absolute inset-0 z-40 pointer-events-none overflow-hidden"
        >
          {popups.map((p) => (
            <div
              key={p.id}
              data-testid="tap-float-popup"
              style={{ left: `${p.x}px`, top: `${p.y}px` }}
              className={`tap-float-coin absolute text-[34px] sm:text-[38px] font-black font-mono-num tracking-tight select-none pointer-events-none ${
                p.isCrit
                  ? 'text-[#FACC15] drop-shadow-[0_4px_16px_rgba(250,204,21,0.95)]'
                  : 'text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)]'
              }`}
            >
              {p.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
