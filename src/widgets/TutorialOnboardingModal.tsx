import React, { useRef, useState } from 'react';
import { LEVEL_SPECS } from '../shared/config/gameData';
import { useGameStore } from '../entities/user/model/useGameStore';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import { getFullAppPack } from '../shared/i18n/fullAppI18n';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { GoldCoinIcon } from './HeaderStatsWidget';

interface Props {
  onClose: () => void;
  onStartEarning?: () => void;
}

const TOTAL_SLIDES = 5;

/**
 * Custom Bespoke Luxury Vector Emblem for the Tutorial & Onboarding Screen:
 * Combines a 3D Golden Imperial Crown, Trading Candlesticks, and a Royal Crest Shield.
 */
const ImperialTraderLogo: React.FC = () => (
  <div className="relative w-20 h-20 flex items-center justify-center">
    <div
      className="absolute inset-0 rounded-full pointer-events-none"
      style={{
        background:
          'radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(56,189,248,0.18) 55%, transparent 78%)',
        filter: 'blur(10px)',
      }}
    />
    <svg
      viewBox="0 0 120 120"
      className="relative z-10 w-20 h-20 drop-shadow-[0_10px_24px_rgba(0,0,0,0.75)]"
      fill="none"
    >
      <defs>
        <linearGradient id="shieldOuterGrad" x1="20" y1="12" x2="100" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE58F" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id="shieldInnerGrad" x1="60" y1="18" x2="60" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="55%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#060B16" />
        </linearGradient>
        <linearGradient id="crownGoldGrad" x1="32" y1="22" x2="88" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="40%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      <path
        d="M60 8L98 22V58C98 84 81 103 60 112C39 103 22 84 22 58V22L60 8Z"
        fill="url(#shieldOuterGrad)"
      />
      <path
        d="M60 13L93 25.5V57.5C93 80.5 78 97.5 60 106C42 97.5 27 80.5 27 57.5V25.5L60 13Z"
        fill="url(#shieldInnerGrad)"
        stroke="#FDE68A"
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />

      <line x1="40" y1="54" x2="40" y2="84" stroke="#F43F5E" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="36.5" y="61" width="7" height="15" rx="2" fill="#F43F5E" />

      <line x1="60" y1="51" x2="60" y2="87" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="56.5" y="57" width="7" height="22" rx="2" fill="#FBBF24" />

      <line x1="80" y1="47" x2="80" y2="81" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="76.5" y="53" width="7" height="19" rx="2" fill="#10B981" />

      <path
        d="M36 45L41 28L52 37L60 23L68 37L79 28L84 45H36Z"
        fill="url(#crownGoldGrad)"
        stroke="#FEF3C7"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="36" y="45" width="48" height="4.5" rx="2" fill="#F59E0B" />
      <circle cx="41" cy="26" r="2.3" fill="#FEF08A" />
      <circle cx="60" cy="20.5" r="2.8" fill="#FFFFFF" />
      <circle cx="79" cy="26" r="2.3" fill="#FEF08A" />
    </svg>
  </div>
);

export const TutorialOnboardingModal: React.FC<Props> = ({
  onClose,
  onStartEarning,
}) => {
  const lang = useGameStore((s) => s.lang);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const hapticsEnabled = useGameStore((s) => s.hapticsEnabled);
  const isFa = lang === 'fa';
  const isRtl = isRtlLanguage(lang);
  const fT = getFullAppPack(lang);
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const touchStartXRef = useRef<number | null>(null);

  const lvl1 = LEVEL_SPECS[0];
  const lvl3 = LEVEL_SPECS[2];
  const lvl5 = LEVEL_SPECS[4];
  const lvl6 = LEVEL_SPECS[5];
  const lvl8 = LEVEL_SPECS[7];
  const lvl10 = LEVEL_SPECS[9];

  const handleNext = () => {
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    if (slideIndex < TOTAL_SLIDES - 1) {
      setSlideIndex((prev) => prev + 1);
    } else {
      if (onStartEarning) onStartEarning();
      onClose();
    }
  };

  const handlePrev = () => {
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    if (slideIndex > 0) {
      setSlideIndex((prev) => prev - 1);
    }
  };

  return (
    <div
      data-testid="tutorial-onboarding-modal"
      dir={isRtl ? 'rtl' : 'ltr'}
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(deltaX) > 45) {
          if (isRtl ? deltaX > 0 : deltaX < 0) {
            handleNext();
          } else {
            handlePrev();
          }
        }
      }}
      className="fixed inset-0 z-[65] max-w-md mx-auto flex flex-col justify-between overflow-hidden select-none text-white"
      style={{
        background:
          'radial-gradient(ellipse 95% 65% at 50% 35%, #113264 0%, #071936 58%, #030A18 100%)',
      }}
    >
      {/* Top Bar: Close Button + Step Progress Pill + Back */}
      <div className="relative z-30 flex items-center justify-between px-5 pt-4">
        <button
          type="button"
          data-testid="tutorial-close-btn"
          aria-label={isFa ? 'بستن آموزش' : 'Close tutorial'}
          onClick={() => {
            playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
            onClose();
          }}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 flex items-center justify-center text-white/85 hover:text-white active:scale-90 transition"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 stroke-current"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/10 text-[11px] font-black text-amber-300 font-mono-num">
            {slideIndex + 1} / {TOTAL_SLIDES}
          </span>
          {slideIndex > 0 && (
            <button
              type="button"
              data-testid="tutorial-prev-btn"
              onClick={handlePrev}
              className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 text-[12px] font-bold text-slate-200 transition"
            >
              {isFa ? 'قبلی' : 'Back'}
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          MAIN SLIDE STAGE (5 CLEAN, ENGAGING, HIGH-CRAFT SLIDES)
          ===================================================================== */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-between px-5 pt-1 pb-2 overflow-y-auto">
        {/* -------------------------------------------------------------------
            SLIDE 1: WELCOME TO RATSRACE & 10-LEVEL EVOLUTION JOURNEY
            ------------------------------------------------------------------- */}
        {slideIndex === 0 && (
          <div
            data-testid="tutorial-slide-1"
            className="flex-1 w-full flex flex-col items-center justify-between py-1 animate-fadeIn"
          >
            <div className="flex flex-col items-center text-center">
              <ImperialTraderLogo />

              <span className="mt-1 px-3 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/35 text-[10.5px] font-black text-amber-300">
                {isFa ? '👑 خوش آمدی به RatsRace' : '👑 Welcome to RatsRace'}
              </span>

              <h2 className="mt-1.5 text-[21px] sm:text-[23px] font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
                {isFa ? 'از زیرزمین تا تاج امپراتوری' : 'From Basement Demo to Imperial Crown'}
              </h2>

              <p className="mt-2 text-[13px] sm:text-[13.5px] font-semibold text-slate-200 leading-[1.7] max-w-[335px] mx-auto">
                {isFa ? (
                  <>
                    سفر تو از یک حساب دمو در <span className="text-amber-300 font-black">سطح ۱</span> آغاز می‌شود. با استخراج هوشمند، سرمایه‌گذاری در آکادمی و فتح لیگ‌ها تا{' '}
                    <span className="text-sky-300 font-black">سطح ۱۰ (امپراتور اقتصاد)</span> صعود کن و افسانه خودت را بساز.
                  </>
                ) : (
                  <>
                    Start at <span className="text-amber-300 font-black">Level 1</span> with a basement demo account, master markets, climb through{' '}
                    <span className="text-sky-300 font-black">10 legendary evolution tiers</span>, and build your empire.
                  </>
                )}
              </p>
            </div>

            {/* Real 5-Character V-Formation Lineup */}
            <div className="relative w-full h-[225px] sm:h-[240px] flex items-end justify-center my-auto">
              <div
                className="absolute bottom-2 w-[300px] h-[52px] rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(251,191,36,0.35) 0%, rgba(56,189,248,0.14) 55%, transparent 80%)',
                  filter: 'blur(9px)',
                }}
              />

              <div className="absolute left-[1%] bottom-[22px] z-10 flex flex-col items-center opacity-90">
                <img
                  src={lvl8.ratImage}
                  alt={lvl8.title_fa}
                  className="h-[130px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]"
                />
                <span dir="ltr" className="mt-0.5 px-1.5 py-0.5 rounded bg-black/60 border border-white/15 text-[9px] font-black font-mono-num text-slate-200">
                  Lv.8
                </span>
              </div>

              <div className="absolute right-[1%] bottom-[22px] z-10 flex flex-col items-center opacity-90">
                <img
                  src={lvl1.ratImage}
                  alt={lvl1.title_fa}
                  className="h-[130px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]"
                />
                <span dir="ltr" className="mt-0.5 px-1.5 py-0.5 rounded bg-black/60 border border-white/15 text-[9px] font-black font-mono-num text-slate-200">
                  Lv.1
                </span>
              </div>

              <div className="absolute left-[17%] bottom-[12px] z-20 flex flex-col items-center">
                <img
                  src={lvl6.ratImage}
                  alt={lvl6.title_fa}
                  className="h-[158px] w-auto object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)]"
                />
                <span dir="ltr" className="mt-0.5 px-2 py-0.5 rounded bg-sky-500/30 border border-sky-400/40 text-[9.5px] font-black font-mono-num text-sky-200">
                  Lv.6
                </span>
              </div>

              <div className="absolute right-[17%] bottom-[12px] z-20 flex flex-col items-center">
                <img
                  src={lvl3.ratImage}
                  alt={lvl3.title_fa}
                  className="h-[158px] w-auto object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)]"
                />
                <span dir="ltr" className="mt-0.5 px-2 py-0.5 rounded bg-emerald-500/30 border border-emerald-400/40 text-[9.5px] font-black font-mono-num text-emerald-200">
                  Lv.3
                </span>
              </div>

              <div className="relative bottom-[2px] z-30 flex flex-col items-center">
                <img
                  src={lvl10.ratImage}
                  alt={lvl10.title_fa}
                  className="h-[192px] sm:h-[205px] w-auto object-contain drop-shadow-[0_16px_28px_rgba(0,0,0,0.95)]"
                />
                <span dir="ltr" className="mt-0.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black font-mono-num shadow-md">
                  Lv.10 MAX
                </span>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            SLIDE 2: TAP MINING & 4 DAILY CHALLENGES
            ------------------------------------------------------------------- */}
        {slideIndex === 1 && (
          <div
            data-testid="tutorial-slide-2"
            className="flex-1 w-full flex flex-col items-center justify-between py-1 animate-fadeIn"
          >
            <div className="text-center mt-1 px-1 space-y-1.5">
              <span className="inline-block px-3 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-[10.5px] font-black text-sky-300">
                {isFa ? '⚡ روتین روزانه حرفه‌ای‌ها' : '⚡ Daily Pro Routine'}
              </span>
              <h3 className="text-[19px] font-black text-white">
                {isFa ? 'استخراج سریع + ۴ چالش طلایی هر روز' : 'Tap Mining + 4 Daily Challenges'}
              </h3>
              <p className="text-[12.5px] font-semibold text-slate-300 leading-relaxed max-w-[335px] mx-auto">
                {isFa
                  ? 'هر ۲۴ ساعت این ۴ چالش را کامل کن تا جایزه ویژه کل روز + جعبه شانس رایگان برایت آزاد شود:'
                  : 'Complete all 4 daily challenges every 24h cycle to unlock the Grand Daily Chest & Coins:'}
              </p>
            </div>

            <div className="w-full grid grid-cols-2 gap-2 my-2">
              {[
                {
                  icon: '🎁',
                  titleFa: 'پاداش حضور روزانه',
                  descFa: 'با استریک متوالی هر روز سکه بیشتر بگیر',
                  titleEn: 'Daily Check-In',
                  descEn: 'Keep your streak alive for growing rewards',
                  tone: 'border-amber-400/35 bg-amber-500/10',
                },
                {
                  icon: '🔐',
                  titleFa: 'کد مورس ۳۰ ثانیه‌ای',
                  descFa: 'ضربه کوتاه = نقطه • نگه داشتن = خط',
                  titleEn: '30s Morse Cipher',
                  descEn: 'Short tap = dot • Long hold = dash',
                  tone: 'border-rose-400/35 bg-rose-500/10',
                },
                {
                  icon: '❓',
                  titleFa: 'معمای روز',
                  descFa: 'پاسخ درست به سوال تخصصی روز',
                  titleEn: 'Daily Riddle',
                  descEn: 'Solve the daily market brain-teaser',
                  tone: 'border-sky-400/35 bg-sky-500/10',
                },
                {
                  icon: '🕯️',
                  titleFa: 'معمای تصویری چارت',
                  descFa: 'تشخیص الگوی کندل و روند بازار',
                  titleEn: 'Chart Puzzle',
                  descEn: 'Predict candlestick market direction',
                  tone: 'border-emerald-400/35 bg-emerald-500/10',
                },
              ].map((card, i) => (
                <div
                  key={i}
                  className={`rounded-2xl border p-2.5 text-start space-y-1 backdrop-blur-md ${card.tone}`}
                >
                  <div className="text-lg">{card.icon}</div>
                  <div className="text-[12px] font-black text-white">
                    {isFa ? card.titleFa : card.titleEn}
                  </div>
                  <div className="text-[10.5px] font-medium text-slate-300 leading-snug">
                    {isFa ? card.descFa : card.descEn}
                  </div>
                </div>
              ))}
            </div>

            {/* Compact Live Stage Preview Card */}
            <div className="w-full rounded-2xl bg-[#101C33]/90 border border-white/10 p-3 flex items-center justify-between gap-3">
              <div className="text-start space-y-1">
                <div className="text-[12.5px] font-black text-amber-300">
                  {isFa ? '🔥 بوست توربو 5x در استخراج' : '🔥 5x Turbo Mining Boost'}
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {isFa
                    ? 'با ارتقای قدرت ضربه و ظرفیت باتری، در چند ثانیه خزانه‌ات را پر کن!'
                    : 'Upgrade tap power & battery capacity to fill your vault fast!'}
                </p>
              </div>
              <img
                src={lvl6.ratImage}
                alt={lvl6.title_fa}
                className="w-16 h-16 object-contain shrink-0 drop-shadow-[0_6px_14px_rgba(0,0,0,0.8)]"
              />
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            SLIDE 3: 57 ACADEMY CARDS, STOCK EXCHANGE & LUCKY CRATES
            ------------------------------------------------------------------- */}
        {slideIndex === 2 && (
          <div
            data-testid="tutorial-slide-3"
            className="flex-1 w-full flex flex-col items-center justify-between py-1 animate-fadeIn"
          >
            <div className="text-center mt-1 px-1 space-y-1.5">
              <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10.5px] font-black text-emerald-300">
                {isFa ? '📈 درآمد غیرفعال هوشمند' : '📈 Smart Passive Profit'}
              </span>
              <h3 className="text-[19px] font-black text-white">
                {isFa ? 'آکادمی کارت‌ها، بورس و جعبه شانس' : 'Academy Cards, Exchange & Crates'}
              </h3>
              <p className="text-[12.5px] font-semibold text-slate-300 leading-relaxed max-w-[335px] mx-auto">
                {isFa
                  ? 'حتی وقتی آفلاین هستی، امپراتوری تو بیکار نمی‌ماند و ساعت‌به‌ساعت برایت سکه می‌سازد.'
                  : 'Even while you are away, your empire keeps generating coins hour after hour.'}
              </p>
            </div>

            <div className="w-full space-y-2.5 my-2">
              <div className="rounded-2xl bg-[#13223D] border border-sky-400/25 p-3 flex items-center gap-3 text-start">
                <div className="w-11 h-11 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-xl shrink-0">
                  🎓
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-black text-white">
                    {isFa ? '۵۷ کارت تخصصی آکادمی ترید' : '57 Specialized Academy Cards'}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    {isFa
                      ? 'کارت‌های مهارت را ارتقا بده تا سود ساعتی (PPH) و قدرت نبردهای PvP تو جهش کند.'
                      : 'Upgrade skill cards to boost both hourly profit (PPH) and PvP tiebreaker strength.'}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#13223D] border border-amber-400/25 p-3 flex items-center gap-3 text-start">
                <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center text-xl shrink-0">
                  📊
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-black text-white">
                    {isFa ? 'تالار بورس و ۳ کمبوی روزانه' : 'Stock Exchange & 3 Daily Combos'}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    {isFa
                      ? 'هر روز روی صندوق‌های کم‌ریسک، متعادل و پرریسک سرمایه‌گذاری کن و سود روزانه شکار کن.'
                      : 'Invest daily across low, medium, and high-risk portfolios for massive daily returns.'}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#13223D] border border-purple-400/25 p-3 flex items-center gap-3 text-start">
                <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-400/35 flex items-center justify-center text-xl shrink-0">
                  🎁
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-black text-white">
                    {isFa ? 'جعبه‌های شانس و کلکسیون نایاب' : 'Lucky Crates & Rare Collection'}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    {isFa
                      ? 'کاراکترهای سه‌بعدی، فریم‌های سلطنتی و پس‌زمینه‌های اختصاصی را در فروشگاه یا جعبه‌ها آزاد کن.'
                      : 'Unlock 3D avatars, royal frames, and rare backgrounds via Store or Lucky Crates.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 rounded-2xl bg-white/[0.05] border border-white/10 px-4 py-2 w-full">
              <img src={lvl5.ratImage} alt={lvl5.title_fa} className="w-12 h-12 object-contain" />
              <div className="text-start">
                <div className="text-[11.5px] font-black text-emerald-300 flex items-center gap-1">
                  <GoldCoinIcon className="w-3.5 h-3.5" withUpArrow />
                  <span>{isFa ? 'هرچه سود ساعتی بالاتر، رشد سریع‌تر!' : 'Higher PPH = Faster Growth!'}</span>
                </div>
                <div className="text-[10.5px] text-slate-300">
                  {isFa ? 'از تب «ارتقا» و «شهر» همین امروز شروع کن.' : 'Start from Improve & City tabs today.'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            SLIDE 4: PVP BATTLES, COMMUNITIES, FRIENDS & ABILITY MULTIPLIER
            ------------------------------------------------------------------- */}
        {slideIndex === 3 && (
          <div
            data-testid="tutorial-slide-4"
            className="flex-1 w-full flex flex-col items-center justify-between py-1 animate-fadeIn"
          >
            <div className="text-center mt-1 px-1 space-y-1.5">
              <span className="inline-block px-3 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/35 text-[10.5px] font-black text-purple-200">
                {isFa ? '⚔️ رقابت، کلونی و پاداش هوشمند' : '⚔️ PvP, Communities & Smart Scaling'}
              </span>
              <h3 className="text-[19px] font-black text-white">
                {isFa ? 'تنها نجنگ؛ با کلونی و مهارت پیش برو' : 'Compete, Team Up & Scale Rewards'}
              </h3>
              <p className="text-[12.5px] font-semibold text-slate-300 leading-relaxed max-w-[335px] mx-auto">
                {isFa
                  ? 'پاداش‌ها در RatsRace برای همه یکسان نیست؛ هرچه توانمندتر و فعال‌تر باشی، سکه بیشتری می‌گیری!'
                  : 'Rewards in RatsRace scale dynamically with your abilities — stronger players earn bigger payouts!'}
              </p>
            </div>

            <div className="w-full space-y-2.5 my-2">
              <div className="rounded-2xl bg-gradient-to-l from-amber-500/15 to-[#13223D] border border-amber-400/35 p-3 flex items-center gap-3 text-start">
                <span className="text-2xl shrink-0">⚡</span>
                <div>
                  <div className="text-[13px] font-black text-amber-200">
                    {isFa ? 'پاداش اختصاصی بر اساس توانایی‌های تو' : 'Ability-Based Quest Multiplier'}
                  </div>
                  <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">
                    {isFa
                      ? 'سطح کاراکتر، سود ساعتی، تعداد کارت‌ها، بردهای نبرد، استریک روزانه و دوستانت ضریب پاداش ماموریت‌هایت را چندبرابر می‌کنند.'
                      : 'Your level, PPH, cards, PvP wins, daily streak, and friends multiply your quest rewards.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-[#13223D] border border-white/10 p-3 text-start space-y-1">
                  <div className="text-xl">⚔️</div>
                  <div className="text-[12.5px] font-black text-white">
                    {isFa ? 'نبردهای هم‌لیگ' : 'Fair League PvP'}
                  </div>
                  <p className="text-[10.5px] text-slate-300 leading-snug">
                    {isFa
                      ? 'رقابت سنگ‌کاغذقیچی با حریف‌های هم‌سطح (±۱ لیگ) و جایزه +۹۰٪ سود.'
                      : 'Face matched rivals (±1 league) and win +90% net contract profits.'}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#13223D] border border-white/10 p-3 text-start space-y-1">
                  <div className="text-xl">🤝</div>
                  <div className="text-[12.5px] font-black text-white">
                    {isFa ? 'دوستان و جوامع' : 'Friends & Squads'}
                  </div>
                  <p className="text-[10.5px] text-slate-300 leading-snug">
                    {isFa
                      ? 'پاداش فوری با ورود هر دوست + ۱۰٪ پورسانت دائمی و رقابت تیمی در جوامع.'
                      : 'Instant invite bonuses + 10% ongoing commission and community leagues.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 rounded-2xl bg-[#111C33] border border-white/10 px-4 py-2 w-full">
              <img src={lvl8.ratImage} alt={lvl8.title_fa} className="w-12 h-12 object-contain" />
              <div className="text-start text-[11px] font-bold text-slate-200 leading-snug">
                {isFa
                  ? 'هر زمان دوستی با لینک تو وارد شود یا سطحش بالا برود، ربات به زبان خودت به تو خبر می‌دهد!'
                  : 'Whenever a friend joins or levels up, the bot notifies you directly in your language!'}
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            SLIDE 5: MYSTERIOUS SEALED IMPERIAL VAULT (NO AIRDROP FORMULAS!)
            ------------------------------------------------------------------- */}
        {slideIndex === 4 && (
          <div
            data-testid="tutorial-slide-5"
            className="flex-1 w-full flex flex-col items-center justify-between py-2 animate-fadeIn"
          >
            <div className="text-center mt-1 px-1 space-y-2">
              <span className="inline-block px-3 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-[10.5px] font-black text-amber-300">
                {isFa ? '🔒 راز بزرگ کلونی' : '🔒 The Great Colony Secret'}
              </span>
              <h3 className="text-[20px] font-black text-amber-200">
                {isFa ? 'درهای خزانه بزرگ هنوز قفل است...' : 'The Grand Vault Remains Sealed...'}
              </h3>
              <p className="text-[13.5px] sm:text-[14.5px] font-bold text-white/95 leading-[1.75] max-w-[335px] mx-auto">
                {isFa
                  ? 'پشت دروازه طلایی RatsRace اتفاقی بزرگ در انتظار است، اما جزئیات و راز آن هنوز برای هیچ‌کس فاش نشده است.'
                  : 'Something extraordinary awaits behind the golden doors of RatsRace — yet its full mystery remains hidden for now.'}
              </p>
            </div>

            {/* Mysterious 3D Golden Sealed Vault Emblem Surrounded by Floating Coins */}
            <div className="relative w-full h-[215px] flex items-center justify-center my-auto">
              <div
                className="absolute w-52 h-52 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(251,191,36,0.34) 0%, rgba(168,85,247,0.16) 55%, transparent 78%)',
                  filter: 'blur(16px)',
                }}
              />

              <div className="absolute right-[15%] top-[8%] w-[52px] h-[52px] rotate-[-14deg] drop-shadow-[0_10px_20px_rgba(0,0,0,0.65)]">
                <GoldCoinIcon className="w-full h-full" />
              </div>

              <div className="absolute left-[16%] top-[20%] w-[40px] h-[40px] rotate-[18deg] drop-shadow-lg">
                <GoldCoinIcon className="w-full h-full" />
              </div>

              <div className="relative z-10 w-[132px] h-[132px] rounded-[34px] bg-gradient-to-b from-[#3B2A12] via-[#1E1B2E] to-[#0B1222] border-2 border-amber-400/70 shadow-[0_18px_48px_rgba(245,158,11,0.35),inset_0_2px_8px_rgba(253,224,71,0.3)] flex items-center justify-center">
                <svg viewBox="0 0 88 88" className="w-20 h-20 drop-shadow-[0_6px_14px_rgba(0,0,0,0.6)]" fill="none">
                  <defs>
                    <linearGradient id="vaultRing" x1="12" y1="12" x2="76" y2="76" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FEF08A" />
                      <stop offset="50%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#92400E" />
                    </linearGradient>
                  </defs>
                  <circle cx="44" cy="44" r="34" fill="#0F172A" stroke="url(#vaultRing)" strokeWidth="5" />
                  <circle cx="44" cy="44" r="24" stroke="#FDE68A" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="4 4" />
                  <path
                    d="M35 41V35C35 30 39 26 44 26C49 26 53 30 53 35V41"
                    stroke="#FDE047"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <rect x="30" y="40" width="28" height="22" rx="6" fill="url(#vaultRing)" />
                  <circle cx="44" cy="49" r="3.2" fill="#0F172A" />
                  <path d="M44 51V56.5" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
                </svg>
              </div>

              <div className="absolute left-[13%] bottom-[6%] z-20 w-[76px] h-[76px] rotate-[-18deg] drop-shadow-[0_14px_28px_rgba(0,0,0,0.8)]">
                <GoldCoinIcon className="w-full h-full" />
              </div>
            </div>

            <div className="w-full rounded-2xl bg-white/[0.06] border border-amber-400/25 px-4 py-3 text-center">
              <p className="text-[12.5px] sm:text-[13px] font-bold text-slate-100 leading-[1.75]">
                {isFa
                  ? 'هیچ‌کس از پیش نمی‌داند کلید طلایی دقیقاً چه زمانی می‌چرخد؛ تنها کسانی که هر روز حضور دارند، مهارت می‌سازند و امپراتوری خود را قوی‌تر می‌کنند، در لحظه بزرگ آماده خواهند بود.'
                  : 'Nobody knows the exact moment the golden vault unlocks — only those who grow stronger every day will be ready when the moment arrives.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          BOTTOM PAGINATION DOTS + PRIMARY ACTION PILL BUTTON
          ===================================================================== */}
      <div className="relative z-20 pb-6 pt-2 px-6 flex flex-col items-center gap-3">
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          data-testid="tutorial-pagination-dots"
          className="flex items-center justify-center gap-2.5"
        >
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
            const isActive = idx === slideIndex;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`${isFa ? 'اسلاید' : 'Slide'} ${idx + 1}`}
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setSlideIndex(idx);
                }}
                className={`rounded-full transition-all duration-200 ${
                  isActive
                    ? 'w-6 h-2.5 bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.85)]'
                    : 'w-2 h-2 bg-white/30 hover:bg-white/50'
                }`}
              />
            );
          })}
        </div>

        {slideIndex < TOTAL_SLIDES - 1 ? (
          <button
            type="button"
            data-testid="tutorial-next-btn"
            onClick={handleNext}
            className="min-w-[168px] px-9 py-3.5 rounded-full bg-gradient-to-b from-[#2AA4FF] to-[#0B84FE] hover:from-[#38ADFF] hover:to-[#168EFF] active:scale-95 transition text-white font-black text-[15.5px] shadow-[0_8px_25px_rgba(11,132,254,0.45)] flex items-center justify-center gap-2"
          >
            <span>{isFa ? 'مرحله بعدی' : 'Next'}</span>
            <svg viewBox="0 0 20 20" className={`w-4 h-4 ${isRtl ? '' : 'rotate-180'}`} fill="none">
              <path
                d="M12.5 5L7.5 10L12.5 15"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : (
          <button
            type="button"
            data-testid="tutorial-finish-btn"
            onClick={handleNext}
            className="min-w-[220px] px-9 py-3.5 rounded-full bg-gradient-to-b from-[#FFC44D] via-[#F59E0B] to-[#D97706] hover:brightness-105 active:scale-95 transition text-slate-950 font-black text-[15.5px] shadow-[0_8px_28px_rgba(245,158,11,0.5)] flex items-center justify-center gap-2"
          >
            <span>{isFa ? 'ورود به RatsRace 🚀' : fT.levelUpContinueBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
};
