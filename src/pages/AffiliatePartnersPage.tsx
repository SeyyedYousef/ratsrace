import React, { useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { LEVEL_SPECS } from '../shared/config/gameData';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import { getFullAppPack } from '../shared/i18n/fullAppI18n';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';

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
    lang,
    referralsCount,
    referredFriendsStarsSpentTotal,
    starsSpentTotal,
    botOwnerConfig,
    soundEnabled,
    hapticsEnabled,
    addToast,
  } = useGameStore();
  const [copied, setCopied] = useState(false);
  const isFa = lang === 'fa';
  const isRtl = isRtlLanguage(lang);
  const fT = getFullAppPack(lang);

  const partnerHandle = botOwnerConfig?.affiliatePartnerHandle || '@RatsRace_Partner';
  const cleanPartnerSlug = partnerHandle.replace(/^@/, '').trim();
  const earnedPartnerStars =
    referralsCount * 10 +
    Math.floor((referredFriendsStarsSpentTotal || 0) * 0.15) +
    Math.floor((starsSpentTotal || 0) * 0.05);
  const approxUsdt = ((earnedPartnerStars / 50) * 0.65).toFixed(2);

  const handleCopyPartnerUsername = async () => {
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    try {
      await navigator.clipboard.writeText(partnerHandle);
    } catch {
      // ignore clipboard fallback in iframe
    }
    setCopied(true);
    addToast(fT.copiedToast(partnerHandle), partnerHandle, 'success');
    window.setTimeout(() => setCopied(false), 2500);
  };

  const handleMessagePartner = () => {
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    const url = `https://t.me/${cleanPartnerSlug}`;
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
    if (tgWebApp?.openTelegramLink) {
      tgWebApp.openTelegramLink(url);
    } else if (tgWebApp?.openLink) {
      tgWebApp.openLink(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      data-testid="affiliate-partners-page"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative min-h-[calc(100vh-76px)] w-full flex flex-col justify-between overflow-x-hidden select-none pt-[72px] pb-24 px-4 text-center"
    >
      {/* 1. FULL-BLEED CINEMATIC BACKGROUND + FRAMING SYNDICATE RATS */}
      <div className="fixed inset-0 max-w-md mx-auto z-0 pointer-events-none overflow-hidden">
        <img
          src={LEVEL_SPECS[9].bgImage}
          alt="Affiliate Empire Background"
          className="w-full h-full object-cover object-center scale-105"
        />
        <img
          src={LEVEL_SPECS[5].ratImage}
          alt=""
          className="absolute -right-14 bottom-12 w-56 h-72 object-contain opacity-40 blur-[0.5px]"
        />
        <img
          src={LEVEL_SPECS[7].ratImage}
          alt=""
          className="absolute -left-14 bottom-12 w-56 h-72 object-contain opacity-40 blur-[0.5px]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(12,18,34,0.78) 0%, rgba(30,22,12,0.58) 34%, rgba(14,17,26,0.86) 68%, rgba(10,15,26,0.97) 100%)',
          }}
        />
        <div className="absolute top-[18%] left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-amber-400/20 blur-3xl" />
      </div>

      {/* 2. TOP SECTION: EXECUTIVE BADGE + 3 GOLDEN 3D STARS + LIVE PARTNER METRICS */}
      <div className="relative z-10 flex flex-col items-center pt-1">
        <span className="px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-[10.5px] font-black text-amber-200 tracking-wide shadow">
          {isFa ? '👑 ویژه سفیران، مدیران کانال و رسانه‌ها' : '👑 Official Creators & Ambassadors Program'}
        </span>

        <h1
          data-testid="affiliate-page-title"
          className="mt-2 text-[20px] sm:text-[22px] font-black text-white tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
        >
          {isFa ? 'همکاری ویژه و سفیران رسمی RatsRace' : fT.affiliateTitle}
        </h1>

        <div className="mt-4 mb-2 flex items-end justify-center gap-3.5">
          <div className="transform -rotate-12 translate-y-1.5 drop-shadow-[0_6px_18px_rgba(251,191,36,0.65)]">
            <Star3DIcon idSuffix="right" className="w-[42px] h-[42px]" />
          </div>
          <div className="transform -translate-y-1.5 scale-110 drop-shadow-[0_10px_28px_rgba(251,191,36,0.85)]">
            <Star3DIcon idSuffix="center" className="w-[62px] h-[62px]" />
          </div>
          <div className="transform rotate-12 translate-y-1.5 drop-shadow-[0_6px_18px_rgba(251,191,36,0.65)]">
            <Star3DIcon idSuffix="left" className="w-[42px] h-[42px]" />
          </div>
        </div>

        <div
          dir="ltr"
          className="text-[44px] sm:text-[48px] font-black text-white leading-none font-mono-num drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]"
        >
          {earnedPartnerStars}
        </div>
        <div className="mt-1 flex items-center justify-center gap-2 text-[13px] font-bold">
          <span dir="ltr" className="text-amber-200">
            Telegram Stars
          </span>
          <span className="text-white/40">•</span>
          <span dir="ltr" className="text-emerald-300 font-mono-num">
            ~{approxUsdt} USDT
          </span>
        </div>
      </div>

      {/* 3. EXECUTIVE PITCH & 3 HIGH-IMPACT AMBASSADOR PERKS */}
      <div className="relative z-10 max-w-[365px] mx-auto space-y-3 mt-4">
        <p
          data-testid="affiliate-main-pitch"
          className="text-[13px] sm:text-[13.5px] font-bold text-slate-100 leading-[1.85] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
        >
          {isFa ? (
            <>
              اگر صاحب کانال، رسانه، پیج یا جامعه‌ای پویا در{' '}
              <span className="text-[#FFE599] font-black">
                تلگرام، یوتیوب، اینستاگرام یا تیک‌تاک
              </span>{' '}
              هستید، اکنون فرصت آن است که مخاطبان خود را وارد یک امپراتوری واقعی کنید و به‌عنوان{' '}
              <span className="text-[#FFE599] font-black">سفیر رسمی RatsRace</span>{' '}
              از مزایای انحصاری، درآمد مستمر و رشد دوطرفه بهره‌مند شوید.
            </>
          ) : (
            <>
              Lead an active audience on{' '}
              <span className="text-[#FFE599] font-black">
                Telegram, YouTube, Instagram, or TikTok
              </span>
              ? Join the official{' '}
              <span className="text-[#FFE599] font-black">RatsRace Ambassador Circle</span>{' '}
              for custom verified campaigns, direct Stars commissions, and VIP partner privileges.
            </>
          )}
        </p>

        {/* 3 Crisp Partner Benefit Cards */}
        <div className="space-y-2 text-start">
          {[
            {
              icon: '⭐',
              titleFa: 'درآمد مستقیم و مستمر از استارز',
              descFa:
                'پورسانت شفاف از خریدهای استارز و فعالیت اعضای دعوت‌شده توسط جامعه شما، همراه با گزارش دقیق عملکرد.',
              titleEn: 'Direct Ongoing Stars Commissions',
              descEn:
                'Transparent commissions on Stars purchases and growth generated by your invited community.',
            },
            {
              icon: '📣',
              titleFa: 'کمپین اختصاصی و جذب عضو واقعی',
              descFa:
                'ثبت ماموریت رسمی، تیک تایید جامعه و معرفی کانال شما به هزاران کاربر فعال داخل ربات.',
              titleEn: 'Verified Quests & Real Audience Growth',
              descEn:
                'Launch custom in-app quests and verified squad badges to grow your channel with real active members.',
            },
            {
              icon: '💎',
              titleFa: 'جایگاه VIP شرکای استراتژیک',
              descFa:
                'دسترسی زودهنگام به رویدادها، پشتیبانی اختصاصی مدیریت و تخصیص ویژه برای سفیران برتر هر فصل.',
              titleEn: 'VIP Strategic Partner Status',
              descEn:
                'Priority manager support, early event access, and exclusive partner allocations for top ambassadors.',
            },
          ].map((perk, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#152038]/85 backdrop-blur-md border border-amber-300/20 px-3.5 py-2.5 flex items-start gap-2.5 shadow-lg"
            >
              <span className="text-lg shrink-0 mt-0.5">{perk.icon}</span>
              <div className="min-w-0">
                <div className="text-[12.5px] font-black text-amber-200">
                  {isFa ? perk.titleFa : perk.titleEn}
                </div>
                <p className="text-[11px] font-medium text-slate-200/90 leading-relaxed mt-0.5">
                  {isFa ? perk.descFa : perk.descEn}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Direct Telegram Contact + Copy Handle Actions */}
        <div className="pt-1 space-y-2">
          <button
            type="button"
            onClick={handleMessagePartner}
            className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#D97706] hover:brightness-110 active:scale-98 text-slate-950 font-black text-[13.5px] shadow-[0_8px_24px_rgba(245,158,11,0.45)] transition flex items-center justify-center gap-2"
          >
            <span>📩</span>
            <span>
              {isFa ? 'ارسال پیام مستقیم برای شروع همکاری' : 'Message Partner Desk Now'}
            </span>
          </button>

          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              data-testid="affiliate-contact-handle"
              onClick={handleCopyPartnerUsername}
              dir="ltr"
              className="px-5 py-1.5 rounded-full bg-black/50 hover:bg-black/65 active:scale-95 border border-[#FFE599]/50 backdrop-blur-md text-[15px] font-black text-white tracking-wide shadow transition flex items-center gap-2"
            >
              <bdi dir="ltr">{partnerHandle}</bdi>
              <span className="text-[11px] text-amber-300">{copied ? '✓' : '📋'}</span>
            </button>
            <span className="text-[10.5px] font-bold text-[#FFE599]/90 drop-shadow">
              {copied
                ? `✅ ${fT.copiedToast(partnerHandle)}`
                : isFa
                ? 'برای کپی آیدی رسمی مدیریت همکاری روی آن بزنید'
                : 'Tap official partner handle to copy'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
