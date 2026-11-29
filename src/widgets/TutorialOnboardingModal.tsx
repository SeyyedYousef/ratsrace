import React, { useRef, useState } from 'react';
import { LEVEL_SPECS } from '../shared/config/gameData';
import { GoldCoinIcon } from './HeaderStatsWidget';

interface Props {
  onClose: () => void;
  onStartEarning?: () => void;
}

const TOTAL_SLIDES = 5;

/**
 * Custom Bespoke Luxury Vector Emblem for the Tutorial & Onboarding Screen:
 * Combines a 3D Golden Imperial Crown, Emerald/Crimson Trading Candlesticks, and a TON Diamond Core.
 */
const ImperialTraderLogo: React.FC = () => (
  <div className="relative w-24 h-24 flex items-center justify-center">
    {/* Ambient Gold & Cyan Aura */}
    <div
      className="absolute inset-0 rounded-full pointer-events-none"
      style={{
        background:
          'radial-gradient(circle, rgba(251,191,36,0.38) 0%, rgba(56,189,248,0.18) 55%, transparent 78%)',
        filter: 'blur(10px)',
      }}
    />
    <svg
      viewBox="0 0 120 120"
      className="relative z-10 w-24 h-24 drop-shadow-[0_10px_24px_rgba(0,0,0,0.75)]"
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
          <stop offset="0%" stopColor="#FFFbeb" />
          <stop offset="40%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="tonGemGrad" x1="46" y1="54" x2="74" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="50%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>

      {/* Outer Octagonal Royal Crest Shield */}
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

      {/* Left Bearish & Right Bullish Candlesticks inside Crest */}
      <line x1="39" y1="53" x2="39" y2="83" stroke="#F43F5E" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="35.5" y="60" width="7" height="15" rx="2" fill="#F43F5E" />

      <line x1="81" y1="47" x2="81" y2="81" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="77.5" y="53" width="7" height="19" rx="2" fill="#10B981" />

      {/* Center TON Blockchain Diamond */}
      <polygon
        points="60,52 74,64 60,91 46,64"
        fill="url(#tonGemGrad)"
        stroke="#BAE6FD"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <line x1="46" y1="64" x2="74" y2="64" stroke="#E0F2FE" strokeWidth="1.2" strokeOpacity="0.8" />
      <line x1="60" y1="52" x2="60" y2="91" stroke="#E0F2FE" strokeWidth="1.2" strokeOpacity="0.8" />

      {/* Top 24K Imperial Crown */}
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
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const touchStartXRef = useRef<number | null>(null);

  const lvl1 = LEVEL_SPECS[0];
  const lvl3 = LEVEL_SPECS[2];
  const lvl5 = LEVEL_SPECS[4];
  const lvl6 = LEVEL_SPECS[5];
  const lvl8 = LEVEL_SPECS[7];
  const lvl10 = LEVEL_SPECS[9];

  const handleNext = () => {
    if (slideIndex < TOTAL_SLIDES - 1) {
      setSlideIndex((prev) => prev + 1);
    } else {
      if (onStartEarning) onStartEarning();
      onClose();
    }
  };

  const handlePrev = () => {
    if (slideIndex > 0) {
      setSlideIndex((prev) => prev - 1);
    }
  };

  return (
    <div
      data-testid="tutorial-onboarding-modal"
      dir="rtl"
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(deltaX) > 45) {
          if (deltaX > 0) {
            handleNext();
          } else {
            handlePrev();
          }
        }
      }}
      className="fixed inset-0 z-[65] max-w-md mx-auto flex flex-col justify-between overflow-hidden select-none text-white"
      style={{
        background:
          'radial-gradient(ellipse 95% 65% at 50% 38%, #0E346E 0%, #061A3A 58%, #020A18 100%)',
      }}
    >
      {/* Top Bar: Close Button + Back Button */}
      <div className="relative z-30 flex items-center justify-between px-5 pt-4">
        <button
          type="button"
          data-testid="tutorial-close-btn"
          aria-label="بستن آموزش"
          onClick={onClose}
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
          <span className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/10 text-[11px] font-bold text-[#94A3B8] font-mono-num">
            {slideIndex + 1} / {TOTAL_SLIDES}
          </span>
          {slideIndex > 0 && (
            <button
              type="button"
              data-testid="tutorial-prev-btn"
              onClick={handlePrev}
              className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 text-[12px] font-bold text-slate-200 transition"
            >
              قبلی
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          MAIN SLIDE STAGE (5 ACCURATE SLIDES WITH REAL CHARACTERS & 10 LEVELS)
          ===================================================================== */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-between px-5 pt-1 pb-3 overflow-hidden">
        {/* -------------------------------------------------------------------
            SLIDE 1: CUSTOM LOGO + 10 LEVELS PROGRESSION + REAL CHARACTERS LINEUP
            ------------------------------------------------------------------- */}
        {slideIndex === 0 && (
          <div
            data-testid="tutorial-slide-1"
            className="flex-1 w-full flex flex-col items-center justify-between py-1 animate-fadeIn"
          >
            <div className="flex flex-col items-center text-center">
              <ImperialTraderLogo />

              <h2 className="mt-1 text-[22px] sm:text-[24px] font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
                امپراتوری ترید و وال‌استریت
              </h2>

              <p className="mt-2.5 text-[13.5px] sm:text-[14.5px] font-bold text-white/95 leading-[1.75] max-w-[345px] mx-auto">
                در یک مسیر استراتژیک ۱ ساله (۳۶۵ روزه)، کاراکتر خود را در{' '}
                <span className="text-amber-300 font-black">۱۰ سطح (Level 1 تا 10)</span>{' '}
                از حساب دمو در زیرزمین تا امپراتور اقتصاد جهانی ارتقا دهید، سود در ساعت خود را افزایش دهید و در نهایت{' '}
                <span className="text-sky-300 font-black">
                  سهمی از ایردراپ بزرگ ما در بلاکچین تون (TON) را دریافت خواهید کرد.
                </span>
              </p>
            </div>

            {/* Real 5-Character V-Formation Lineup from LEVEL_SPECS */}
            <div className="relative w-full h-[235px] sm:h-[250px] flex items-end justify-center my-auto">
              {/* Floor spotlight glow */}
              <div
                className="absolute bottom-2 w-[310px] h-[55px] rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(59,130,246,0.45) 0%, rgba(14,52,110,0.15) 60%, transparent 80%)',
                  filter: 'blur(8px)',
                }}
              />

              {/* Far Left: Level 8 Whale */}
              <div className="absolute left-[1%] bottom-[24px] z-10 flex flex-col items-center opacity-90">
                <img
                  src={lvl8.ratImage}
                  alt={lvl8.title_fa}
                  className="h-[135px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]"
                />
                <span dir="ltr" className="mt-0.5 px-1.5 py-0.5 rounded bg-black/60 border border-white/15 text-[9px] font-black font-mono-num text-slate-200">
                  Lv.8
                </span>
              </div>

              {/* Far Right: Level 1 Demo Beginner */}
              <div className="absolute right-[1%] bottom-[24px] z-10 flex flex-col items-center opacity-90">
                <img
                  src={lvl1.ratImage}
                  alt={lvl1.title_fa}
                  className="h-[135px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]"
                />
                <span dir="ltr" className="mt-0.5 px-1.5 py-0.5 rounded bg-black/60 border border-white/15 text-[9px] font-black font-mono-num text-slate-200">
                  Lv.1
                </span>
              </div>

              {/* Mid Left: Level 6 Wall Street Prop Manager */}
              <div className="absolute left-[17%] bottom-[14px] z-20 flex flex-col items-center">
                <img
                  src={lvl6.ratImage}
                  alt={lvl6.title_fa}
                  className="h-[165px] w-auto object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)]"
                />
                <span dir="ltr" className="mt-0.5 px-2 py-0.5 rounded bg-sky-500/30 border border-sky-400/40 text-[9.5px] font-black font-mono-num text-sky-200">
                  Lv.6
                </span>
              </div>

              {/* Mid Right: Level 3 Prop Trainee */}
              <div className="absolute right-[17%] bottom-[14px] z-20 flex flex-col items-center">
                <img
                  src={lvl3.ratImage}
                  alt={lvl3.title_fa}
                  className="h-[165px] w-auto object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)]"
                />
                <span dir="ltr" className="mt-0.5 px-2 py-0.5 rounded bg-emerald-500/30 border border-emerald-400/40 text-[9.5px] font-black font-mono-num text-emerald-200">
                  Lv.3
                </span>
              </div>

              {/* Front Center Hero: Level 10 Emperor */}
              <div className="relative bottom-[2px] z-30 flex flex-col items-center">
                <img
                  src={lvl10.ratImage}
                  alt={lvl10.title_fa}
                  className="h-[198px] sm:h-[210px] w-auto object-contain drop-shadow-[0_16px_28px_rgba(0,0,0,0.95)]"
                />
                <span dir="ltr" className="mt-0.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black font-mono-num shadow-md">
                  Lv.10 MAX
                </span>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            SLIDE 2: TAP MINING + 24-HOUR DAILY CHALLENGES (MORSE, RIDDLE, CHART)
            ------------------------------------------------------------------- */}
        {slideIndex === 1 && (
          <div
            data-testid="tutorial-slide-2"
            className="flex-1 w-full flex flex-col items-center justify-between py-2 animate-fadeIn"
          >
            <div className="text-center mt-2 px-1 space-y-1.5">
              <h3 className="text-[18px] font-black text-amber-300">
                استخراج، بوست‌ها و چالش‌های ۲۴ ساعته
              </h3>
              <p className="text-[14px] sm:text-[15px] font-bold text-white/95 leading-[1.7] max-w-[345px] mx-auto">
                هر ۲۴ ساعت (راس ساعت{' '}
                <span dir="ltr" className="text-amber-300 font-black">
                  00:00 UTC
                </span>
                ) با استخراج و بوست توربو{' '}
                <span dir="ltr" className="text-amber-300 font-black">
                  5x
                </span>
                ، رمزگشایی <span className="text-sky-300">کد مورس ۳۰ ثانیه‌ای</span>، پاسخ به{' '}
                <span className="text-sky-300">معمای روز</span> و پیش‌بینی{' '}
                <span className="text-emerald-300">معمای تصویری چارت</span>، سکه متناسب با سطح خود (۱ تا ۱۰) دریافت کنید.
              </p>
            </div>

            {/* 3D Angled Smartphone Mockup with Real Level 6 Character & Stage */}
            <div className="relative w-full h-[310px] flex items-center justify-center my-auto">
              <span
                dir="ltr"
                className="absolute left-[10%] top-[10%] text-[24px] font-black font-mono-num text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
              >
                +280
              </span>
              <span
                dir="ltr"
                className="absolute left-[14%] top-[44%] text-[19px] font-black font-mono-num text-[#FACC15] drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
              >
                +1,400
              </span>
              <span
                dir="ltr"
                className="absolute right-[13%] top-[24%] text-[20px] font-black font-mono-num text-white/55"
              >
                • —
              </span>
              <span
                dir="ltr"
                className="absolute right-[11%] top-[44%] text-[28px] font-black font-mono-num text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]"
              >
                +280
              </span>
              <span
                dir="ltr"
                className="absolute right-[11%] top-[65%] text-[22px] font-black font-mono-num text-[#FACC15] drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]"
              >
                5x⚡
              </span>

              <div
                style={{
                  transform: 'perspective(850px) rotateY(-14deg) rotateX(3deg)',
                }}
                className="relative w-[172px] h-[300px] rounded-[28px] bg-[#0B1324] border-[4px] border-[#94A3B8] shadow-[-18px_22px_45px_rgba(0,0,0,0.85),0_0_30px_rgba(59,130,246,0.25)] overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-12 h-3 rounded-full bg-black z-30" />

                {/* Real Stage Background from LEVEL_SPECS */}
                <img
                  src={lvl6.bgImage}
                  alt="Mining Stage"
                  className="absolute inset-0 w-full h-full object-cover brightness-90"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/80" />

                {/* Mini Header inside phone */}
                <div className="relative z-10 pt-5 px-2.5">
                  <div className="flex items-center justify-between text-[8px] text-white/90">
                    <div className="w-6 h-6 rounded-md overflow-hidden border border-white/30 bg-[#1E293B]">
                      <img
                        src={lvl6.image}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-2 py-0.5 rounded-full bg-sky-500/80 text-[7px] font-black">
                      Lv.6 / 10
                    </div>
                  </div>
                  <div
                    dir="ltr"
                    className="mt-2 flex items-center justify-center gap-1 text-[13px] font-black font-mono-num text-white drop-shadow"
                  >
                    <GoldCoinIcon className="w-4 h-4" />
                    <span>61,318,898</span>
                  </div>
                </div>

                {/* Real Character inside phone */}
                <div className="relative z-10 flex-1 flex items-center justify-center">
                  <img
                    src={lvl6.ratImage}
                    alt={lvl6.title_fa}
                    className="h-[155px] w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)]"
                  />
                </div>

                {/* Mini Bottom Nav inside phone */}
                <div className="relative z-10 h-8 bg-[#121B2E]/95 border-t border-white/10 px-2 flex items-center justify-around text-[7px] text-slate-300">
                  <span>ارتقا</span>
                  <span>شهر</span>
                  <span className="text-amber-300 font-black">استخراج</span>
                  <span>دوستان</span>
                  <span>ماموریت</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            SLIDE 3: 100 ACADEMY CARDS + STOCK EXCHANGE (3 DAILY COMBO FUNDS)
            ------------------------------------------------------------------- */}
        {slideIndex === 2 && (
          <div
            data-testid="tutorial-slide-3"
            className="flex-1 w-full flex flex-col items-center justify-between py-2 animate-fadeIn"
          >
            <div className="text-center mt-2 px-1 space-y-1.5">
              <h3 className="text-[18px] font-black text-amber-300">
                آکادمی ۱۰۰ کارته و تالار بورس اوراق بهادار
              </h3>
              <p className="text-[14px] sm:text-[15px] font-bold text-white/95 leading-[1.7] max-w-[345px] mx-auto">
                در بخش <span className="text-sky-300">ارتقا (آکادمی ترید)</span> با ارتقای{' '}
                <span className="text-amber-300 font-black">۱۰۰ کارت آموزشی در ۵ فصل</span>، سود در ساعت (PPH) خود را دائماً بالا ببرید و هر روز در{' '}
                <span className="text-emerald-300 font-black">بورس اوراق بهادار شهر</span> روی ۳ کارت کمبو (کم‌ریسک، ریسک متوسط مثل شماره‌های +888 و پرریسک) سرمایه‌گذاری کنید.
              </p>
            </div>

            {/* Dual Overlapping Phone Mockups with Real Character & Real Cards */}
            <div className="relative w-full h-[310px] flex items-center justify-center my-auto">
              {/* Back Left Phone: 5-Chapter Academy Cards List */}
              <div className="relative -ml-10 -translate-x-10 scale-[0.88] w-[155px] h-[275px] rounded-[24px] bg-[#131C31] border-[3.5px] border-[#64748B] shadow-2xl overflow-hidden flex flex-col p-2.5 opacity-90">
                <div className="w-10 h-2.5 rounded-full bg-black mx-auto mb-2" />
                <div className="flex items-center justify-between bg-[#1E293B] rounded-lg p-1.5 mb-2 text-[7px]">
                  <span className="text-amber-300 font-bold">مفاهیم پایه</span>
                  <span className="text-slate-400">مدیریت ریسک</span>
                  <span className="text-slate-400">پرایس اکشن</span>
                </div>
                <div className="space-y-1.5 flex-1 overflow-hidden">
                  {[
                    { title: 'عبارت بازیابی (Seed)', pph: '+1.8K', color: 'bg-amber-500/20' },
                    { title: 'استیبل‌کوین طلا (PAXG)', pph: '+3.2K', color: 'bg-emerald-500/20' },
                    { title: 'انضباط حد ضرر', pph: '+5.4K', color: 'bg-sky-500/20' },
                    { title: 'شماره کلکسیونی +888', pph: 'بورس', color: 'bg-purple-500/20' },
                    { title: 'شکار نقدینگی بانک‌ها', pph: '+14.2K', color: 'bg-pink-500/20' },
                  ].map((c, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg bg-[#1E2A44] border border-white/10 p-1.5 flex items-center justify-between"
                    >
                      <div className="text-right">
                        <div className="text-[7.5px] font-bold text-white truncate max-w-[80px]">
                          {c.title}
                        </div>
                        <div dir="ltr" className="text-[7px] text-emerald-300 font-mono-num">
                          {c.pph}
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-md ${c.color} border border-white/15`} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Front Right Phone: Active Card Upgrade Sheet with Real Level 5 Character */}
              <div className="relative z-20 translate-x-5 w-[172px] h-[296px] rounded-[26px] bg-[#162035] border-[4px] border-[#94A3B8] shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col justify-end">
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-12 h-3 rounded-full bg-black z-30" />

                <div className="absolute inset-0 bg-[#0F172A]/90 p-3 pt-7 space-y-2 opacity-45">
                  <div className="h-6 rounded-lg bg-white/10" />
                  <div className="h-12 rounded-lg bg-white/10" />
                  <div className="h-12 rounded-lg bg-white/10" />
                </div>

                <div className="relative z-10 rounded-t-[20px] bg-[#28334A] border-t border-white/15 p-3 text-center space-y-2 shadow-2xl">
                  <div className="relative w-16 h-16 mx-auto rounded-full bg-amber-400/20 flex items-center justify-center shadow-[0_0_25px_rgba(251,191,36,0.45)] overflow-hidden">
                    <img
                      src={lvl5.ratImage}
                      alt={lvl5.title_fa}
                      className="w-14 h-14 object-contain"
                    />
                  </div>
                  <div className="text-[11px] font-black text-white">
                    مدیریت ریسک و بورس روزانه
                  </div>
                  <p className="text-[7.5px] text-slate-300 leading-relaxed">
                    افزایش دائمی سود در ساعت (PPH) و باز کردن جعبه شانس روزانه در شهر
                  </p>
                  <div dir="ltr" className="flex items-center justify-center gap-1 text-[9px] font-black text-emerald-300 font-mono-num">
                    <GoldCoinIcon className="w-3.5 h-3.5" withUpArrow />
                    <span>+14,220 / ساعت</span>
                  </div>
                  <div
                    dir="ltr"
                    className="w-full py-1.5 rounded-xl bg-[#2AA4FF] text-white font-black text-[9px] flex items-center justify-center gap-1 shadow"
                  >
                    <GoldCoinIcon className="w-3 h-3" />
                    <span>ارتقاء کارت</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            SLIDE 4: INVITE FRIENDS, SYNDICATES & LEVEL-SCALED QUEST REWARDS
            ------------------------------------------------------------------- */}
        {slideIndex === 3 && (
          <div
            data-testid="tutorial-slide-4"
            className="flex-1 w-full flex flex-col items-center justify-between py-2 animate-fadeIn"
          >
            <div className="text-center mt-2 px-1 space-y-1.5">
              <h3 className="text-[18px] font-black text-amber-300">
                دعوت دوستان و اقتصاد هوشمند مبتنی بر سطح
              </h3>
              <p className="text-[14px] sm:text-[15px] font-bold text-white/95 leading-[1.7] max-w-[345px] mx-auto">
                با دعوت دوستان و فعالیت در جوامع پورسانت دائمی بگیرید؛ همچنین در این ربات، هرچه{' '}
                <span className="text-amber-300 font-black">سطح کاراکتر (۱ تا ۱۰) و فعالیت شما بیشتر باشد</span>، سکه دریافتی شما در تمام ماموریت‌ها و جعبه‌های شانس به صورت خودکار چند برابر می‌شود!
              </p>
            </div>

            {/* Tilted Dual Phone Mockup with Real Level 8 Character */}
            <div className="relative w-full h-[310px] flex items-center justify-center my-auto">
              <div
                style={{
                  transform: 'perspective(800px) rotateZ(-8deg) translateX(-34px) translateY(8px) scale(0.86)',
                }}
                className="w-[155px] h-[265px] rounded-[24px] bg-[#111A2E] border-[3px] border-[#475569] opacity-75 shadow-xl overflow-hidden p-2.5"
              >
                <div className="h-4 w-16 bg-white/10 rounded mb-2" />
                <div className="space-y-1.5">
                  <div className="h-10 rounded-lg bg-white/10" />
                  <div className="h-10 rounded-lg bg-white/10" />
                  <div className="h-10 rounded-lg bg-white/10" />
                </div>
              </div>

              <div
                style={{
                  transform: 'perspective(850px) rotateZ(10deg) rotateY(-10deg) translateX(12px)',
                }}
                className="relative z-20 w-[170px] h-[290px] rounded-[26px] bg-[#162138] border-[4px] border-[#94A3B8] shadow-[-16px_20px_45px_rgba(0,0,0,0.9)] overflow-hidden p-3 flex flex-col justify-between"
              >
                <div className="w-11 h-2.5 rounded-full bg-black mx-auto" />

                <div className="text-center mt-1">
                  <div className="text-[11px] font-black text-white">دعوت دوستان و جامعه</div>
                  <div className="text-[7px] text-slate-300 mt-0.5">
                    پاداش فوری + ۱۰٪ پورسانت استخراج دوستان
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 my-1">
                  <div className="rounded-lg bg-[#23304C] border border-white/10 p-1.5 text-center">
                    <div dir="ltr" className="text-[8px] font-black text-amber-300 font-mono-num">
                      +25,000
                    </div>
                    <div className="text-[6.5px] text-slate-300">دعوت عادی</div>
                  </div>
                  <div className="rounded-lg bg-[#23304C] border border-purple-400/30 p-1.5 text-center">
                    <div dir="ltr" className="text-[8px] font-black text-purple-300 font-mono-num">
                      ⭐ +100,000
                    </div>
                    <div className="text-[6.5px] text-slate-300">تلگرام پریمیوم</div>
                  </div>
                </div>

                <div className="relative rounded-xl bg-gradient-to-l from-[#1E293B] to-[#283552] border border-amber-400/35 p-2 overflow-hidden">
                  <div dir="ltr" className="flex items-center gap-1 text-[11px] font-black text-white font-mono-num">
                    <GoldCoinIcon className="w-3.5 h-3.5" />
                    <span>+41.5M</span>
                  </div>
                  <div className="mt-1 inline-block px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-black text-[7px]">
                    دریافت پورسانت
                  </div>
                  <img
                    src={lvl8.ratImage}
                    alt={lvl8.title_fa}
                    className="absolute left-1 bottom-0 h-12 w-auto object-contain"
                  />
                </div>

                <div className="w-full py-1.5 rounded-xl bg-[#22C55E] text-white font-black text-[8.5px] text-center shadow">
                  دعوت یک دوست
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            SLIDE 5: GRAND AIRDROP ON THE TON BLOCKCHAIN (NO JRAT MENTION)
            ------------------------------------------------------------------- */}
        {slideIndex === 4 && (
          <div
            data-testid="tutorial-slide-5"
            className="flex-1 w-full flex flex-col items-center justify-between py-2 animate-fadeIn"
          >
            <div className="text-center mt-2 px-1 space-y-1.5">
              <h3 className="text-[19px] font-black text-amber-300">
                ایردراپ بزرگ در بلاکچین تون (TON)
              </h3>
              <p className="text-[15.5px] sm:text-[17px] font-bold text-white leading-[1.7] max-w-[340px] mx-auto">
                هر چه بیشتر در بازی پیشرفت کنید، در پایان فصل{' '}
                <span className="text-amber-300 font-black">
                  سهمی بزرگ‌تر از ایردراپ بزرگ ما در بلاکچین تون را دریافت خواهید کرد.
                </span>
              </p>
            </div>

            {/* Center Blue 3D TON Wallet App Icon Surrounded by Floating 3D Gold Coins */}
            <div className="relative w-full h-[235px] flex items-center justify-center my-auto">
              <div className="absolute right-[14%] top-[6%] w-[68px] h-[68px] rotate-[-14deg] drop-shadow-[0_10px_20px_rgba(0,0,0,0.65)]">
                <GoldCoinIcon className="w-full h-full" />
              </div>

              <div className="absolute right-[40%] top-[2%] w-[28px] h-[28px] rotate-[12deg] opacity-90 drop-shadow-md">
                <GoldCoinIcon className="w-full h-full" />
              </div>

              <div className="absolute left-[15%] top-[22%] w-[46px] h-[46px] rotate-[18deg] drop-shadow-lg">
                <GoldCoinIcon className="w-full h-full" />
              </div>

              <div className="absolute right-[18%] top-[52%] w-[18px] h-[18px] opacity-85">
                <GoldCoinIcon className="w-full h-full" />
              </div>

              {/* Center 3D Blue TON Wallet Squircle Icon */}
              <div className="relative z-10 w-[132px] h-[132px] rounded-[34px] bg-gradient-to-b from-[#2AA4FF] via-[#0B84FE] to-[#0057CC] shadow-[0_18px_45px_rgba(11,132,254,0.45),inset_0_2px_4px_rgba(255,255,255,0.45)] flex items-center justify-center">
                <svg viewBox="0 0 80 80" className="w-20 h-20 drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]" fill="none">
                  <path
                    d="M24 24L45 16C48 15 51 17 51 20V26H24V24Z"
                    fill="#7DD3FC"
                  />
                  <rect
                    x="16"
                    y="24"
                    width="48"
                    height="36"
                    rx="9"
                    fill="#F8FAFC"
                  />
                  <rect
                    x="44"
                    y="35"
                    width="22"
                    height="14"
                    rx="6"
                    fill="#38BDF8"
                  />
                  <rect
                    x="46"
                    y="37"
                    width="18"
                    height="10"
                    rx="5"
                    fill="#F8FAFC"
                  />
                  <circle cx="52" cy="42" r="3" fill="#0284C7" />
                </svg>
              </div>

              <div className="absolute left-[11%] bottom-[4%] z-20 w-[96px] h-[96px] rotate-[-18deg] drop-shadow-[0_14px_28px_rgba(0,0,0,0.8)]">
                <GoldCoinIcon className="w-full h-full" />
              </div>
            </div>

            <div className="text-center mb-1 px-2">
              <p className="text-[14px] sm:text-[15px] font-bold text-white/95 leading-[1.7] max-w-[345px] mx-auto">
                سهم شما از ایردراپ بزرگ در بلاکچین تون بر اساس سود در ساعت (PPH)، ارتقاء در ۱۰ سطح کاراکتر، ۱۰۰ کارت آکادمی، کلکسیون کاراکترها و فریم‌ها و اتصال کیف پول TON محاسبه و پرداخت می‌شود.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          BOTTOM PAGINATION DOTS + PRIMARY ACTION PILL BUTTON
          ===================================================================== */}
      <div className="relative z-20 pb-7 pt-2 px-6 flex flex-col items-center gap-3.5">
        <div
          dir="rtl"
          data-testid="tutorial-pagination-dots"
          className="flex items-center justify-center gap-2.5"
        >
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
            const isActive = idx === slideIndex;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`اسلاید ${idx + 1}`}
                onClick={() => setSlideIndex(idx)}
                className={`rounded-full transition-all duration-200 ${
                  isActive
                    ? 'w-3 h-3 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)] scale-110'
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
            className="min-w-[148px] px-9 py-3.5 rounded-full bg-gradient-to-b from-[#2AA4FF] to-[#0B84FE] hover:from-[#38ADFF] hover:to-[#168EFF] active:scale-95 transition text-white font-black text-[16px] shadow-[0_8px_25px_rgba(11,132,254,0.45)] flex items-center justify-center gap-2"
          >
            <span>بعدی</span>
            <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none">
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
            className="min-w-[215px] px-9 py-3.5 rounded-full bg-gradient-to-b from-[#FFC44D] via-[#F59E0B] to-[#D97706] hover:brightness-105 active:scale-95 transition text-white font-black text-[16px] shadow-[0_8px_28px_rgba(245,158,11,0.5)] flex items-center justify-center gap-2"
          >
            <span>شروع کسب درآمد</span>
            <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none">
              <path
                d="M12.5 5L7.5 10L12.5 15"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
