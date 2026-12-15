import React, { useState, useMemo } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import {
  ACADEMY_CARDS,
  AcademyCard,
  CardCategory,
  CRYPTO_IMPROVE_BARS,
} from '../shared/config/gameData';
import {
  calculateCardUpgradeCost,
  calculateCardNextPphGain,
  calculateCardCumulativePph,
  evaluateCardUnlockAndCapStatus,
  computeProgressiveBarState,
  evaluateCardMaintenanceStatus,
  evaluateFlashHappyHourState,
} from '../shared/lib/economyEngine';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import { getGamificationI18n } from '../shared/i18n/gamificationI18n';
import {
  getLocalizedAcademyCard,
  getLocalizedCardTitle,
  getLocalizedSectionTitle,
} from '../shared/i18n/academyCardsI18n';
import { GoldCoinIcon, formatXEmpireNumber } from '../widgets/HeaderStatsWidget';
import { AcademyCardArtwork } from '../widgets/AcademyCardArtwork';

interface CoinParticle {
  id: number;
  left: number;
  delay: number;
  size: number;
}

const SilverCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 36 36" className={`shrink-0 select-none ${className}`} fill="none">
    <circle cx="18" cy="18" r="15" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.5" />
    <circle cx="18" cy="18" r="11" fill="#94A3B8" />
  </svg>
);

const MaxFlameIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 select-none ${className}`} fill="none">
    <path
      d="M12 2C12 2 6 8 6 13.5C6 17.09 8.91 20 12.5 20C16.09 20 19 17.09 19 13.5C19 11.2 17.8 8.8 16.2 7.2C16.2 7.2 15.8 9.8 14.2 10.2C14.2 7.2 12 2 12 2Z"
      fill="#34D399"
    />
  </svg>
);

export const ImproveAcademyPage: React.FC = () => {
  const {
    balanceCheese,
    characterLevel,
    cardLevels,
    lastAcademyMaintenanceTimestamp,
    flashHappyHourUntil,
    serviceAcademyCardsMaintenance,
    upgradeCardWithQuiz,
    bypassCardQuizWithStars,
    lang,
    soundEnabled,
    hapticsEnabled,
    addToast,
  } = useGameStore();

  const maintStatus = evaluateCardMaintenanceStatus(lastAcademyMaintenanceTimestamp, Date.now());
  const happyHourState = evaluateFlashHappyHourState(Date.now(), flashHappyHourUntil);

  const [activeBar, setActiveBar] = useState<CardCategory>('mining');
  const [selectedCard, setSelectedCard] = useState<AcademyCard | null>(null);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [answerInputText, setAnswerInputText] = useState<string>('');
  const [quizError, setQuizError] = useState<boolean>(false);
  const [coinParticles, setCoinParticles] = useState<CoinParticle[]>([]);

  const isFa = lang === 'fa';
  const isRtl = isRtlLanguage(lang);
  const gT = getGamificationI18n(lang);

  const triggerCoinBurst = () => {
    const batch: CoinParticle[] = Array.from({ length: 18 }).map((_, idx) => ({
      id: Date.now() + idx,
      left: 10 + Math.round(Math.random() * 80),
      delay: Math.round(Math.random() * 220),
      size: 16 + Math.round(Math.random() * 10),
    }));
    setCoinParticles(batch);
    window.setTimeout(() => {
      setCoinParticles([]);
    }, 1100);
  };

  const progressiveBarState = useMemo(
    () =>
      computeProgressiveBarState({
        bars: CRYPTO_IMPROVE_BARS,
        cards: ACADEMY_CARDS,
        cardLevels,
      }),
    [cardLevels]
  );

  const unlockedBarsMap = progressiveBarState.unlockedMap as Record<CardCategory, boolean>;

  const visibleBars = useMemo(
    () =>
      CRYPTO_IMPROVE_BARS.filter((bar) =>
        progressiveBarState.visibleBarIds.includes(bar.id)
      ),
    [progressiveBarState.visibleBarIds]
  );

  const activeBarSpec = useMemo(
    () => CRYPTO_IMPROVE_BARS.find((b) => b.id === activeBar) || CRYPTO_IMPROVE_BARS[0],
    [activeBar]
  );

  const prevBarSpec = useMemo(() => {
    const idx = CRYPTO_IMPROVE_BARS.findIndex((b) => b.id === activeBar);
    if (idx > 1) return CRYPTO_IMPROVE_BARS[idx - 1];
    return CRYPTO_IMPROVE_BARS[1];
  }, [activeBar]);

  const isCurrentBarUnlocked = Boolean(unlockedBarsMap[activeBar]);

  const activeBarCards = useMemo(
    () => ACADEMY_CARDS.filter((c) => c.category === activeBar),
    [activeBar]
  );

  const groupedSections = useMemo(() => {
    const groups: { sectionTitleFa: string; sectionTitleEn: string; cards: AcademyCard[] }[] = [];
    for (const card of activeBarCards) {
      const existing = groups.find((g) => g.sectionTitleEn === card.sectionTitle_en);
      if (existing) {
        existing.cards.push(card);
      } else {
        groups.push({
          sectionTitleFa: card.sectionTitle_fa.replace(/\s*\([^)]*\)/g, ''),
          sectionTitleEn: card.sectionTitle_en,
          cards: [card],
        });
      }
    }
    return groups;
  }, [activeBarCards]);

  const getCardStatus = (card: AcademyCard) => {
    const currentLvl = cardLevels[card.id] || 0;
    const prereqCard = card.prerequisiteCardId
      ? ACADEMY_CARDS.find((c) => c.id === card.prerequisiteCardId) || null
      : null;
    const prereqReqLvl = card.prerequisiteCardLevel ?? (prereqCard ? 3 : 0);
    const prereqCurLvl = prereqCard ? cardLevels[prereqCard.id] || 0 : 0;

    const status = evaluateCardUnlockAndCapStatus({
      currentCardLevel: currentLvl,
      maxCardLevel: card.maxLevel,
      characterLevel,
      requiredUserLevel: card.requiredUserLevel,
      prerequisiteCardLevelRequired: prereqReqLvl,
      prerequisiteCardCurrentLevel: prereqCurLvl,
      hasPrerequisiteCard: Boolean(prereqCard),
      levelsPerUserLevel: card.levelsPerUserLevel ?? 5,
    });

    return {
      currentLvl,
      prereqCard,
      prereqReqLvl,
      prereqCurLvl,
      ...status,
      isSectionLocked: !unlockedBarsMap[card.category],
    };
  };

  const shuffledQuizOptions = useMemo(() => {
    if (!selectedCard) return [];
    const localized = getLocalizedAcademyCard(selectedCard, lang);
    const rawOptions = localized.options;
    const items = rawOptions.map((text, originalIndex) => ({
      text,
      isCorrect: originalIndex === localized.correctIndex,
    }));
    const seed = selectedCard.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const swapIdx = (seed % (items.length - 1)) + 1;
    const copy = [...items];
    const temp = copy[0];
    copy[0] = copy[swapIdx];
    copy[swapIdx] = temp;
    return copy;
  }, [selectedCard, lang]);

  const handleOpenCardModal = (card: AcademyCard) => {
    const st = getCardStatus(card);

    if (st.isSectionLocked) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      const curLabel =
        gT.categoryLabels[activeBarSpec.id] ||
        (isFa ? activeBarSpec.label_fa : activeBarSpec.label_en);
      const prevLabel =
        gT.categoryLabels[prevBarSpec.id] ||
        (isFa ? prevBarSpec.label_fa : prevBarSpec.label_en);
      addToast(
        curLabel,
        gT.sectionUnlockNote(curLabel, prevLabel),
        'error'
      );
      return;
    }

    if (!st.isPrereqMet && st.prereqCard) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      const prereqTitle = getLocalizedCardTitle(st.prereqCard, lang);
      addToast(
        prereqTitle,
        gT.requiresCardLevel(prereqTitle, st.prereqReqLvl),
        'error'
      );
      return;
    }

    if (!st.isInitialUserLevelMet || st.isCappedByUserLevel) {
      const targetUserLvl = !st.isInitialUserLevelMet
        ? card.requiredUserLevel
        : st.requiredNextUserLevelForCap;
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      addToast(
        gT.requiresUserLevel(targetUserLvl),
        `Lv. ${characterLevel} → Lv. ${targetUserLvl}`,
        'error'
      );
      return;
    }

    setSelectedCard(card);
    setSelectedOptionIdx(null);
    setAnswerInputText('');
    setQuizError(false);
  };

  const handleCoinDivClick = (e: React.MouseEvent, card: AcademyCard) => {
    e.stopPropagation();
    const st = getCardStatus(card);

    if (st.isSectionLocked || st.isLocked) {
      handleOpenCardModal(card);
      return;
    }

    if (st.isMaxed) return;

    if (st.currentLvl === 0) {
      handleOpenCardModal(card);
      return;
    }

    const costExp = card.costExponent ?? 1.55;
    const pphExp = card.pphExponent ?? 1.38;
    const rawCost = calculateCardUpgradeCost(card.baseCost, st.currentLvl, costExp);
    const cost = Math.max(1, Math.round(rawCost * happyHourState.upgradeCostMultiplier));
    const pphGain = calculateCardNextPphGain(
      card.basePph,
      st.currentLvl,
      pphExp,
      true,
      card.maxLevel
    );
    const nextLvl = st.currentLvl + 1;
    const bonusCheese = nextLvl === card.maxLevel ? card.masteryBonusCheese : 0;

    const ok = upgradeCardWithQuiz(card.id, cost, pphGain, bonusCheese);
    if (ok) {
      triggerCoinBurst();
    } else {
      addToast(
        gT.notEnoughCoinsTitle,
        gT.notEnoughCoinsDesc(cost.toLocaleString('en-US')),
        'error'
      );
    }
  };

  const handlePrimaryUpgradeAction = (card: AcademyCard) => {
    const liveCardLevels = useGameStore.getState().cardLevels;
    const currentLvl = liveCardLevels[card.id] || 0;
    if (currentLvl >= card.maxLevel) return;

    const costExp = card.costExponent ?? 1.55;
    const pphExp = card.pphExponent ?? 1.38;
    const rawCost = calculateCardUpgradeCost(card.baseCost, currentLvl, costExp);
    const cost = Math.max(1, Math.round(rawCost * happyHourState.upgradeCostMultiplier));
    const pphGain = calculateCardNextPphGain(
      card.basePph,
      currentLvl,
      pphExp,
      true,
      card.maxLevel
    );

    if (currentLvl === 0) {
      const correctOptionPosition = shuffledQuizOptions.findIndex((o) => o.isCorrect);
      const trimmedInput = answerInputText.trim().toLowerCase();

      const matchedByOptionClick =
        selectedOptionIdx !== null && shuffledQuizOptions[selectedOptionIdx]?.isCorrect === true;
      const matchedByNumberInput = trimmedInput === String(correctOptionPosition + 1);
      const matchedByKeyword =
        trimmedInput.length >= 2 &&
        (card.answerKeyword_fa.toLowerCase().includes(trimmedInput) ||
          trimmedInput.includes(card.answerKeyword_fa.toLowerCase()) ||
          card.answerKeyword_en.toLowerCase().includes(trimmedInput) ||
          trimmedInput.includes(card.answerKeyword_en.toLowerCase()) ||
          shuffledQuizOptions[correctOptionPosition]?.text.toLowerCase().includes(trimmedInput));

      if (!matchedByOptionClick && !matchedByNumberInput && !matchedByKeyword) {
        setQuizError(true);
        playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
        addToast(gT.incorrectQuizTitle, gT.incorrectQuizDesc, 'error');
        return;
      }

      const ok = upgradeCardWithQuiz(card.id, cost, pphGain, 0);
      if (ok) {
        triggerCoinBurst();
        setSelectedCard(null);
        addToast(
          gT.cardUnlockedTitle(getLocalizedCardTitle(card, lang)),
          `+${pphGain.toLocaleString('en-US')} /h`,
          'levelup'
        );
      } else {
        addToast(
          gT.notEnoughCoinsTitle,
          gT.notEnoughCoinsDesc(cost.toLocaleString('en-US')),
          'error'
        );
      }
      return;
    }

    const nextLvl = currentLvl + 1;
    const bonusCheese = nextLvl === card.maxLevel ? card.masteryBonusCheese : 0;
    const ok = upgradeCardWithQuiz(card.id, cost, pphGain, bonusCheese);
    if (ok) {
      triggerCoinBurst();
      setSelectedCard(null);
      addToast(
        gT.upgradedToLevelTitle(nextLvl),
        `+${pphGain.toLocaleString('en-US')} /h`,
        'success'
      );
    } else {
      addToast(
        gT.notEnoughCoinsTitle,
        gT.notEnoughCoinsDesc(cost.toLocaleString('en-US')),
        'error'
      );
    }
  };

  return (
    <div className="min-h-[calc(100vh-146px)] bg-[#131C2E] pb-24 select-none relative">
      {coinParticles.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
          {coinParticles.map((p) => (
            <div
              key={p.id}
              style={{
                left: `${p.left}%`,
                bottom: '12%',
                animationDelay: `${p.delay}ms`,
                width: `${p.size}px`,
                height: `${p.size}px`,
              }}
              className="absolute animate-bounce"
            >
              <GoldCoinIcon className="w-full h-full" />
            </div>
          ))}
        </div>
      )}

      {/* 1. MINIMALIST TOP CATEGORY BAR */}
      <div className="sticky top-0 z-20 bg-[#131C2E]/95 backdrop-blur-md border-b border-white/[0.07] px-4">
        <div className="flex items-center justify-start gap-6 overflow-x-auto no-scrollbar">
          {visibleBars.map((bar) => {
            const isActive = activeBar === bar.id;
            const isBarOpen = unlockedBarsMap[bar.id];
            return (
              <button
                key={bar.id}
                data-testid={`improve-tab-${bar.id}`}
                onClick={() => setActiveBar(bar.id)}
                className={`relative py-3 text-[13.5px] font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 ${
                  isActive
                    ? 'text-white'
                    : isBarOpen
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-500 hover:text-slate-400'
                }`}
              >
                {!isBarOpen && <span className="text-[11px] opacity-80">🔒</span>}
                <span>{gT.categoryLabels[bar.id] || (isFa ? bar.label_fa : bar.label_en)}</span>
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#38BDF8] rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Maintenance & Happy Hour Status Banners */}
      {(maintStatus.rustPercent > 0 || happyHourState.isActive) && (
        <div className="mx-4 mt-3 space-y-2">
          {happyHourState.isActive && (
            <div className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold flex items-center justify-between">
              <span>{gT.happyHourDiscountBadge}</span>
              <span className="font-mono-num font-black">-15%</span>
            </div>
          )}
          {maintStatus.rustPercent > 0 && (
            <div className="px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-between gap-3">
              <div className="text-xs font-bold text-rose-200">
                {gT.maintStatusDegraded(maintStatus.rustPercent)}
              </div>
              <button
                type="button"
                onClick={() => serviceAcademyCardsMaintenance()}
                className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] shrink-0 active:scale-95 transition"
              >
                {gT.maintBtnRestore(maintStatus.rustPercent)}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Section Unlock Note (only shown when viewing a locked tab) */}
      {!isCurrentBarUnlocked && (
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-[#1A253B] border border-white/[0.07] text-xs font-medium text-slate-300 leading-relaxed">
          {gT.sectionUnlockNote(
            gT.categoryLabels[activeBarSpec.id] || (isFa ? activeBarSpec.label_fa : activeBarSpec.label_en),
            gT.categoryLabels[prevBarSpec.id] || (isFa ? prevBarSpec.label_fa : prevBarSpec.label_en)
          )}
        </div>
      )}

      {/* 2. MINIMALIST CARD LIST */}
      <div className="px-4 pt-3.5 space-y-5">
        {groupedSections.map((group) => (
          <section key={group.sectionTitleEn} className="space-y-2">
            <div className="px-0.5">
              <h2 className="text-xs font-bold text-slate-400">
                {getLocalizedSectionTitle(group.sectionTitleFa, group.sectionTitleEn, lang)}
              </h2>
            </div>

            <div className="space-y-2">
              {group.cards.map((card) => {
                const st = getCardStatus(card);
                const {
                  currentLvl,
                  prereqCard,
                  prereqReqLvl,
                  isMaxed,
                  isPrereqMet,
                  isInitialUserLevelMet,
                  isCappedByUserLevel,
                  requiredNextUserLevelForCap,
                  isLocked,
                  isSectionLocked,
                  canDirectUpgradeFromCoinButton,
                } = st;

                const effectiveLocked = isLocked || isSectionLocked;
                const costExp = card.costExponent ?? 1.55;
                const pphExp = card.pphExponent ?? 1.38;
                const rawNextCost = calculateCardUpgradeCost(card.baseCost, currentLvl, costExp);
                const nextCost = Math.max(
                  1,
                  Math.round(rawNextCost * happyHourState.upgradeCostMultiplier)
                );
                const nextPphGain = calculateCardNextPphGain(
                  card.basePph,
                  currentLvl,
                  pphExp,
                  true,
                  card.maxLevel
                );

                return (
                  <div
                    key={card.id}
                    data-testid={`academy-card-${card.id}`}
                    onClick={() => handleOpenCardModal(card)}
                    dir="ltr"
                    className={`rounded-2xl p-2.5 flex items-center justify-between gap-3 transition-colors select-none border ${
                      effectiveLocked
                        ? 'bg-[#182234]/65 border-white/[0.04] opacity-75 cursor-not-allowed'
                        : 'bg-[#1C283E] hover:bg-[#212F49] border-white/[0.07] active:scale-[0.99] cursor-pointer'
                    }`}
                  >
                    {/* Right in RTL: Minimalist Icon Box + Clean Title & Profit */}
                    <div className="flex items-center gap-3 min-w-0 flex-1 flex-row-reverse">
                      {/* Minimal 56x56 Squircle Icon */}
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#131C2E] border border-white/[0.07]">
                        <AcademyCardArtwork
                          card={card}
                          size="sm"
                          currentLevel={currentLvl}
                          isLocked={effectiveLocked}
                        />
                        <span className="absolute bottom-1 left-1.5 text-[10px] font-bold text-slate-300 font-mono-num leading-none">
                          Lv.{currentLvl}
                        </span>
                      </div>

                      {/* Clean Title + Single Metric / Lock Line */}
                      <div
                        dir={isRtl ? 'rtl' : 'ltr'}
                        className={`min-w-0 flex-1 space-y-0.5 ${isRtl ? 'text-right' : 'text-left'}`}
                      >
                        <div className="text-[14px] font-bold text-white truncate">
                          {getLocalizedCardTitle(card, lang)}
                        </div>

                        <div
                          dir="ltr"
                          className={`flex items-center gap-1 ${isRtl ? 'justify-end' : 'justify-start'}`}
                        >
                          {card.customGainBadge ? (
                            <span className="text-xs font-bold text-sky-300 font-mono-num">
                              {card.customGainBadge}
                            </span>
                          ) : (
                            <>
                              <span className="text-xs font-bold text-slate-300 font-mono-num">
                                +{nextPphGain.toLocaleString('en-US')}
                              </span>
                              <GoldCoinIcon className="w-3.5 h-3.5" />
                            </>
                          )}
                        </div>

                        {!isPrereqMet && prereqCard ? (
                          <div className="text-[11px] text-slate-400 truncate">
                            {gT.requiresCardLevel(
                              getLocalizedCardTitle(prereqCard, lang).split(/[،,]/)[0],
                              prereqReqLvl
                            )}
                          </div>
                        ) : !isInitialUserLevelMet || isCappedByUserLevel ? (
                          <div className="text-[11px] text-slate-400 truncate">
                            {gT.requiresUserLevel(
                              !isInitialUserLevelMet
                                ? card.requiredUserLevel
                                : requiredNextUserLevelForCap
                            )}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {/* Left: Clean Minimal Price Pill */}
                    <div
                      data-testid={`academy-card-coin-btn-${card.id}`}
                      onClick={(e) => handleCoinDivClick(e, card)}
                      className={`shrink-0 px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all ${
                        canDirectUpgradeFromCoinButton
                          ? 'bg-[#131C2E] hover:bg-[#2563EB]/25 active:scale-95 border border-amber-400/35 cursor-pointer'
                          : 'bg-[#131C2E]/70 border border-white/[0.05]'
                      }`}
                    >
                      {isMaxed ? (
                        <MaxFlameIcon className="w-5 h-5" />
                      ) : effectiveLocked ? (
                        <div className="flex items-center gap-1.5 text-slate-400 font-mono-num text-[13.5px] font-bold">
                          <span>{formatXEmpireNumber(nextCost)}</span>
                          <SilverCoinIcon className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13.5px] font-bold text-white font-mono-num">
                            {formatXEmpireNumber(nextCost)}
                          </span>
                          <GoldCoinIcon className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* 3. MINIMALIST BOTTOM-SHEET MODAL */}
      {selectedCard &&
        (() => {
          const currentLvl = cardLevels[selectedCard.id] || 0;
          const isFirstTimeUnlock = currentLvl === 0;
          const isMaxed = currentLvl >= selectedCard.maxLevel;
          const costExp = selectedCard.costExponent ?? 1.55;
          const pphExp = selectedCard.pphExponent ?? 1.38;
          const rawNextCost = calculateCardUpgradeCost(selectedCard.baseCost, currentLvl, costExp);
          const nextCost = Math.max(
            1,
            Math.round(rawNextCost * happyHourState.upgradeCostMultiplier)
          );
          const nextPphGain = calculateCardNextPphGain(
            selectedCard.basePph,
            currentLvl,
            pphExp,
            true,
            selectedCard.maxLevel
          );
          const currentTotalPph = calculateCardCumulativePph(
            selectedCard.basePph,
            currentLvl,
            pphExp,
            true,
            selectedCard.maxLevel
          );
          const afterUpgradeTotalPph = currentTotalPph + nextPphGain;
          const canAfford = balanceCheese >= nextCost;

          return (
            <div
              onClick={() => setSelectedCard(null)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end justify-center pt-16"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md bg-[#182236] border-t border-white/10 rounded-t-3xl px-5 pt-5 pb-6 shadow-2xl max-h-[84vh] overflow-y-auto no-scrollbar"
              >
                <button
                  onClick={() => setSelectedCard(null)}
                  aria-label="Close"
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition"
                >
                  ✕
                </button>

                {/* Minimal Centered Icon */}
                <div className="w-16 h-16 rounded-2xl mx-auto overflow-hidden border border-white/10 bg-[#131C2E]">
                  <AcademyCardArtwork card={selectedCard} size="lg" currentLevel={currentLvl} />
                </div>

                {(() => {
                  const localizedModalCard = getLocalizedAcademyCard(selectedCard, lang);
                  return (
                    <>
                      <div className="text-center mt-3">
                        <span className="text-[11px] font-medium text-slate-400 font-mono-num">
                          Lv.{currentLvl} / {selectedCard.maxLevel}
                        </span>
                        <h3 className="text-lg font-bold text-white mt-0.5">
                          {localizedModalCard.title}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                          {localizedModalCard.lesson}
                        </p>
                      </div>

                      {!isMaxed && (
                        <div
                          dir="ltr"
                          className="mt-3.5 py-2.5 rounded-xl bg-[#131C2E] border border-white/[0.06] text-center"
                        >
                          <div className="inline-flex items-center justify-center gap-1.5">
                            <GoldCoinIcon className="w-4 h-4" />
                            <span className="text-sm font-bold text-emerald-400 font-mono-num">
                              +{nextPphGain.toLocaleString('en-US')} /h
                            </span>
                            <span className="text-xs text-slate-400 font-mono-num">
                              ({currentTotalPph.toLocaleString('en-US')} →{' '}
                              {afterUpgradeTotalPph.toLocaleString('en-US')})
                            </span>
                          </div>
                        </div>
                      )}

                      {isFirstTimeUnlock && (
                        <div
                          dir={isRtl ? 'rtl' : 'ltr'}
                          className={`mt-3.5 bg-[#131C2E] border border-white/[0.07] rounded-2xl p-3 space-y-2 ${
                            isRtl ? 'text-right' : 'text-left'
                          }`}
                        >
                          <p className="text-xs font-bold text-white leading-snug">
                            {localizedModalCard.question}
                          </p>

                          <div className="space-y-1.5">
                            {shuffledQuizOptions.map((opt, idx) => {
                              const isSelected = selectedOptionIdx === idx;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  data-testid={`quiz-option-${idx}`}
                                  onClick={() => {
                                    setSelectedOptionIdx(idx);
                                    setAnswerInputText(String(idx + 1));
                                    setQuizError(false);
                                  }}
                                  className={`w-full px-3 py-2 rounded-xl border text-xs font-medium transition flex items-center gap-2 ${
                                    isRtl ? 'text-right' : 'text-left'
                                  } ${
                                    isSelected
                                      ? 'bg-[#2563EB]/25 border-[#38BDF8] text-white'
                                      : 'bg-[#182236] border-white/[0.06] text-slate-300 hover:border-white/15'
                                  }`}
                                >
                                  <span className="w-4 h-4 rounded bg-black/30 flex items-center justify-center text-[10px] font-mono-num font-bold shrink-0">
                                    {idx + 1}
                                  </span>
                                  <span className="flex-1 leading-snug">{opt.text}</span>
                                </button>
                              );
                            })}
                          </div>

                          <input
                            type="text"
                            value={answerInputText}
                            onChange={(e) => {
                              setAnswerInputText(e.target.value);
                              const num = parseInt(e.target.value.trim(), 10);
                              if (num >= 1 && num <= 4) {
                                setSelectedOptionIdx(num - 1);
                              }
                              setQuizError(false);
                            }}
                            placeholder={gT.quizInputPlaceholder}
                            className={`w-full rounded-xl bg-[#0F1726] border px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none ${
                              quizError ? 'border-red-500' : 'border-white/10 focus:border-[#38BDF8]'
                            }`}
                          />
                        </div>
                      )}
                    </>
                  );
                })()}

                <div className="mt-4 space-y-2">
                  {isMaxed ? (
                    <div className="w-full py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-sm text-center">
                      {gT.maxLevelLabel}
                    </div>
                  ) : (
                    <button
                      type="button"
                      data-testid="modal-primary-upgrade-btn"
                      disabled={!canAfford}
                      onClick={() => handlePrimaryUpgradeAction(selectedCard)}
                      dir="ltr"
                      className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white font-bold text-sm transition active:scale-[0.99] flex items-center justify-center gap-2"
                    >
                      <GoldCoinIcon className="w-4 h-4" />
                      <span className="font-mono-num">{nextCost.toLocaleString('en-US')}</span>
                    </button>
                  )}

                  {isFirstTimeUnlock && (
                    <button
                      type="button"
                      onClick={async () => {
                        const paid = await bypassCardQuizWithStars(selectedCard.id, 5, nextPphGain, 0);
                        if (paid) {
                          triggerCoinBurst();
                          setSelectedCard(null);
                        }
                      }}
                      className="w-full py-1.5 rounded-xl text-slate-400 hover:text-white text-[11px] font-medium transition"
                    >
                      {gT.instantUnlockStarsBtn}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
};
