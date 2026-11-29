import React, { useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { LEVEL_SPECS } from '../shared/config/gameData';

const Star3DIcon: React.FC<{ className?: string; idSuffix: string }> = ({
  className = 'w-12 h-12',
  idSuffix,
}) => (
  <svg
    viewBox="0 0 64 64"
    className={`select-none ${className}`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id={`starBody_${idSuffix}`} x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF6B7" />
        <stop offset="35%" stopColor="#FFD84D" />
        <stop offset="75%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id={`starHighlight_${idSuffix}`} x1="20" y1="8" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#FFE066" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path
      d="M32 4.5L39.9 20.6L57.7 23.2C59.5 23.5 60.2 25.7 58.9 27L46 39.5L49.1 57.2C49.4 59 47.5 60.4 45.9 59.5L32 51.2L18.1 59.5C16.5 60.4 14.6 59 14.9 57.2L18 39.5L5.1 27C3.8 25.7 4.5 23.5 6.3 23.2L24.1 20.6L32 4.5Z"
      fill={`url(#starBody_${idSuffix})`}
      stroke="#FDE68A"
      strokeWidth="1.2"
    />
    <path
      d="M32 6.8L25.1 21.2L9.2 23.5L20.8 34.7L32 32V6.8Z"
      fill={`url(#starHighlight_${idSuffix})`}
    />
  </svg>
);

export const AffiliatePartnersPage: React.FC = () => {
  const {
    referralsCount,
    referredFriendsStarsSpentTotal,
    starsSpentTotal,
    botOwnerConfig,
    addToast,
  } = useGameStore();
  const [copied, setCopied] = useState(false);

  const partnerHandle = botOwnerConfig?.affiliatePartnerHandle || '@JustRats_Partner';
  const earnedPartnerStars =
    referralsCount * 10 +
    Math.floor((referredFriendsStarsSpentTotal || 0) * 0.15) +
    Math.floor((starsSpentTotal || 0) * 0.05);
  const approxUsdt = ((earnedPartnerStars / 50) * 0.65).toFixed(2);

  const handleCopyPartnerUsername = async () => {
    try {
      await navigator.clipboard.writeText(partnerHandle);
    } catch {
      // ignore clipboard fallback in iframe
    }
    setCopied(true);
    addToast(
      'نام کاربری همکاری کپی شد',
      `${partnerHandle} — در تلگرام پیام دهید`,
      'success'
    );
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      data-testid="affiliate-partners-page"
      dir="rtl"
      className="relative min-h-[calc(100vh-76px)] w-full flex flex-col justify-between overflow-hidden select-none pt-[76px] pb-7 px-5 text-center"
    >
      {/* =====================================================================
          1. FULL-BLEED CINEMATIC BACKGROUND + FRAMING SYNDICATE RATS
          (Matches image_32361775.png visual depth and character framing)
          ===================================================================== */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src={LEVEL_SPECS[9].bgImage}
          alt="Affiliate Empire Background"
          className="w-full h-full object-cover object-center scale-105"
        />
        {/* Framing real characters from LEVEL_SPECS on the left and right edges */}
        <img
          src={LEVEL_SPECS[5].ratImage}
          alt=""
          className="absolute -right-14 bottom-12 w-56 h-72 object-contain opacity-45 blur-[0.5px]"
        />
        <img
          src={LEVEL_SPECS[7].ratImage}
          alt=""
          className="absolute -left-14 bottom-12 w-56 h-72 object-contain opacity-45 blur-[0.5px]"
        />

        {/* Warm Golden-Amber & Dark Vignette Overlay so text is 100% legible */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,23,40,0.72) 0%, rgba(35,27,15,0.52) 36%, rgba(18,16,14,0.78) 70%, rgba(12,17,29,0.94) 100%)',
          }}
        />
        <div className="absolute top-[22%] left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-amber-400/25 blur-3xl" />
      </div>

      {/* =====================================================================
          2. TOP SECTION: SUBTITLE + 3 GOLDEN 3D STARS + STATS
          ===================================================================== */}
      <div className="relative z-10 flex flex-col items-center pt-3">
        {/* Top Subtitle (Matches "کمیسیون معرف شما" placement in image_32361775.png) */}
        <h1
          data-testid="affiliate-page-title"
          className="text-[19px] sm:text-[20px] font-extrabold text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
        >
          همکاری ویژه و کمیسیون سفیران
        </h1>

        {/* 3 Glowing 3D Golden Stars (Exact arrangement of image_32361775.png) */}
        <div className="mt-6 mb-2.5 flex items-end justify-center gap-3.5">
          <div className="transform -rotate-12 translate-y-1.5 drop-shadow-[0_6px_18px_rgba(251,191,36,0.65)]">
            <Star3DIcon idSuffix="right" className="w-[46px] h-[46px]" />
          </div>
          <div className="transform -translate-y-1.5 scale-110 drop-shadow-[0_10px_28px_rgba(251,191,36,0.85)]">
            <Star3DIcon idSuffix="center" className="w-[68px] h-[68px]" />
          </div>
          <div className="transform rotate-12 translate-y-1.5 drop-shadow-[0_6px_18px_rgba(251,191,36,0.65)]">
            <Star3DIcon idSuffix="left" className="w-[46px] h-[46px]" />
          </div>
        </div>

        {/* Centerpiece Number & Label (Matches "67 / Telegram Stars / ~0.9 USDT") */}
        <div
          dir="ltr"
          className="text-[48px] sm:text-[52px] font-black text-white leading-none font-mono-num drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]"
        >
          {earnedPartnerStars}
        </div>
        <div
          dir="ltr"
          className="mt-1 text-[16px] font-bold text-white/95 tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
        >
          Telegram Stars
        </div>
        <div
          dir="ltr"
          className="mt-0.5 text-[13px] font-bold text-white/75 font-mono-num drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
        >
          ~{approxUsdt} USDT
        </div>
      </div>

      {/* =====================================================================
          3. MAIN PERSUASIVE INFLUENCER / CHANNEL OWNER COPY + USERNAME
          ===================================================================== */}
      <div className="relative z-10 max-w-[355px] mx-auto space-y-3.5 mt-3">
        <p
          data-testid="affiliate-main-pitch"
          className="text-[14px] sm:text-[14.5px] font-bold text-white leading-[1.8] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
        >
          اگر صاحب کانال، رسانه یا کامیونیتی فعالی در{' '}
          <span className="text-[#FFE599] font-black">تلگرام، یوتیوب، اینستاگرام، تیک‌تاک یا توییتر (X)</span>{' '}
          هستید و می‌خواهید به عنوان سفیر رسمی، کمپین اختصاصی ماموریت و جامعه تاییدشده در بات داشته باشید و{' '}
          <span className="text-[#FFE599] font-black">
            سهمی ویژه از ایردراپ بزرگ ما در بلاکچین تون (TON)
          </span>{' '}
          دریافت کنید، همین حالا پیام بدهید:
        </p>

        {/* Prominent Clickable Username Handle */}
        <div className="pt-0.5 pb-0.5 flex flex-col items-center gap-1">
          <button
            type="button"
            data-testid="affiliate-contact-handle"
            onClick={handleCopyPartnerUsername}
            dir="ltr"
            className="px-5 py-2 rounded-full bg-black/45 hover:bg-black/60 active:scale-95 border border-[#FFE599]/55 backdrop-blur-md text-[19px] sm:text-[20px] font-black text-white tracking-wide shadow-[0_4px_20px_rgba(0,0,0,0.75)] transition flex items-center gap-2"
          >
            <bdi dir="ltr">{partnerHandle}</bdi>
          </button>
          <span className="text-[11px] font-bold text-[#FFE599] drop-shadow">
            {copied ? '✅ نام کاربری کپی شد!' : 'برای کپی نام کاربری روی آن بزنید'}
          </span>
        </div>

        {/* Bottom Commission & Tokenomics Note */}
        <p className="text-[13px] font-semibold text-white/90 leading-[1.75] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] pt-0.5">
          سفیران و معرف‌ها علاوه بر{' '}
          <span className="text-[#FFE599] font-bold">سهمیه VIP ایردراپ سالانه و ثبت ماموریت‌های زمان‌دار</span>، به ازای هر خرید استارز توسط دوستان دعوت‌شده{' '}
          <bdi dir="ltr" className="font-bold text-white">
            5%
          </bdi>{' '}
          پورسانت مستقیم استارز در امتیاز ایردراپ نهایی خود دریافت می‌کنند.
        </p>
      </div>
    </div>
  );
};
