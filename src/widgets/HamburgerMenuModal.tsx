import React, { useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import {
  DEFAULT_ENV_OWNER,
  isAuthorizedBotOwner,
  isAuthorizedNumericOwnerId,
} from '../shared/lib/botOwnerEngine';
import {
  SUPPORTED_TELEGRAM_LANGUAGES,
  getLanguageMeta,
  getTranslation,
  isRtlLanguage,
} from '../shared/i18n/dictionaries';

interface EducationalVideoLesson {
  id: string;
  episode: string;
  duration: string;
  titleFa: string;
  summaryFa: string;
  highlightsFa: string[];
  actionLabelFa: string;
  targetTab: 'mining' | 'improve' | 'city' | 'quests' | 'airdrop';
  targetCitySub?: 'hub' | 'investments' | 'lucky_box';
}

export const EDUCATIONAL_VIDEOS_CATALOG: EducationalVideoLesson[] = [
  {
    id: 'vid_1_economy',
    episode: 'فصل ۱ • اقتصاد ۳۶۵ روزه',
    duration: '۰۴:۲۰',
    titleFa: 'نقشه راه ۱ ساله و ۱۴ سطح تکامل موش‌ها',
    summaryFa:
      'آشنایی با سیستم اقتصاد متوازن ۳۶۵ روزه، نحوه ارتقای لول از موش فاضلاب تا امپراتور گادرت و تاثیر ضریب فعالیت کاربر روی تمام پاداش‌ها.',
    highlightsFa: [
      'هرچه لول، سود ساعتی (PPH) و فعالیت شما بیشتر باشد، پاداش ماموریت‌ها و جعبه‌ها به صورت خودکار چند برابر می‌شود.',
      'تکامل کاراکتر در ۱۴ سطح با سقف انرژی، ضریب ضربه و اسکین‌های اختصاصی همراه است.',
    ],
    actionLabelFa: 'ورود به بخش استخراج',
    targetTab: 'mining',
  },
  {
    id: 'vid_2_cards',
    episode: 'فصل ۲ • آکادمی و کارت‌ها',
    duration: '۰۵:۴۵',
    titleFa: 'استراتژی ۵۵ کارت ارتقا و قفل‌های خوشه‌ای (لول ۵ و ۱۰)',
    summaryFa:
      'چگونه در ۵ شاخه مهارت سرمایه‌گذاری کنیم تا با رساندن یک کارت کلیدی به لول ۵ یا لول ۱۰، هم‌زمان ۳ تا ۴ کارت جدید و پرقدرت باز شوند.',
    highlightsFa: [
      'کارت‌ها بر اساس بازگشت سرمایه (Payback Hours) به دسته‌های سریع، متعادل و پرستیژ تقسیم شده‌اند.',
      'پاسخ درست به آزمون علمی هر کارت، بدون لو رفتن جواب، ضریب سود ساعتی لانه را جهش می‌دهد.',
    ],
    actionLabelFa: 'مشاهده کارت‌های ارتقا',
    targetTab: 'improve',
  },
  {
    id: 'vid_3_stock',
    episode: 'فصل ۳ • بورس اوراق بهادار',
    duration: '۰۶:۱۰',
    titleFa: 'شکار کمبوی روزانه در ۲۴ صندوق بورس اوراق بهادار',
    summaryFa:
      'آموزش کامل ۳ سطح ریسک بورس: کم‌ریسک (شمش طلای PAXG و اوراق خزانه)، ریسک متوسط (شماره کلکسیونی +888 و گرام) و پرریسک (اهرم ۱۰۰x و شورت‌اسکوییز).',
    highlightsFa: [
      'هر ۲۴ ساعت (راس ساعت 00:00 UTC) ۳ فرصت سرمایه‌گذاری جدید دارید.',
      'پیدا کردن ۳ صندوق طلایی کمبو در هر سطح ریسک بیشترین بازدهی روزانه را نصیب شما می‌کند.',
    ],
    actionLabelFa: 'ورود به بورس اوراق بهادار',
    targetTab: 'city',
    targetCitySub: 'investments',
  },
  {
    id: 'vid_4_daily_24h',
    episode: 'فصل ۴ • چالش‌های ۲۴ ساعته',
    duration: '۰۴:۵۰',
    titleFa: 'کد مورس ۳۰ ثانیه‌ای، معمای روز و چارت کندل‌استیک',
    summaryFa:
      'آموزش ثبت سریع نقطه (•) و خط تیره (—) در کد مورس روزانه، تحلیل کندل‌های معمای تصویری (رشد می‌کنه ▲ یا می‌ریزه ▼) و سوالات تاریخی تقویم ۳۶۵ روزه.',
    highlightsFa: [
      'کد مورس و معمای روز هر کدام ۳ فرصت تلاش در ۲۴ ساعت دارند (مورس با تایمر ۳۰ ثانیه).',
      'معمای تصویری چارت کندل‌استیک ۱ فرصت پیش‌بینی دقیق در هر ۲۴ ساعت دارد.',
    ],
    actionLabelFa: 'رفتن به چالش‌های روزانه',
    targetTab: 'quests',
  },
  {
    id: 'vid_5_lucky_boxes',
    episode: 'فصل ۵ • جعبه‌های شانس',
    duration: '۰۳:۵۵',
    titleFa: 'جعبه رایگان ۲۴ ساعته و کلکسیون ۳۶ کاراکتر و فریم‌ها',
    summaryFa:
      'نحوه باز کردن جعبه تدارکات رایگان هر ۲۴ ساعت و بررسی شانس دقیق ۱۰ جعبه ستاره‌ای برای دریافت کاراکترهای Epic، فریم‌های آواتار و خرس‌های تدی.',
    highlightsFa: [
      'جعبه تدارکات روزانه کاملاً رایگان است و هر ۲۴ ساعت ریست می‌شود.',
      'تمام ۳۶ کاراکتر (پایه، پرمیوم، اپیک)، فریم‌ها و پس‌زمینه‌ها در جعبه‌های شانس قابل دریافت هستند.',
    ],
    actionLabelFa: 'باز کردن جعبه شانس',
    targetTab: 'city',
    targetCitySub: 'lucky_box',
  },
  {
    id: 'vid_6_airdrop',
    episode: 'فصل ۶ • ایردراپ بزرگ TON',
    duration: '۰۵:۱۵',
    titleFa: 'فرمول دریافت سهم از ایردراپ بزرگ در بلاکچین تون (TON)',
    summaryFa:
      'چگونه کیف پول TON خود را متصل کنیم، تراکنش آن‌چین ثبت نماییم و با ارتقاء تا سطح ۱۰ و افزایش سود در ساعت (PPH)، سهمی بزرگ‌تر از ایردراپ بزرگ ما در بلاکچین تون دریافت کنیم.',
    highlightsFa: [
      'اتصال کیف پول TON، ارسال تراکنش آن‌چین و عضویت در جامعه تلگرامی ۳ شرط اصلی اسنپ‌شات هستند.',
      'کدهای مخفی ویدیوهای یوتیوب را در بخش ماموریت‌ها وارد کنید تا پاداش سکه ویژه بگیرید.',
    ],
    actionLabelFa: 'مشاهده صفحه ایردراپ',
    targetTab: 'airdrop',
  },
];

interface Props {
  onClose: () => void;
  onOpenTutorial?: () => void;
  onOpenOwnerPanel?: () => void;
}

/**
 * Top 15 Languages in Telegram & Telegram Mini Apps
 * Fully wired to live i18n dictionary switching across the entire application.
 */
export const TOP_TELEGRAM_LANGUAGES: Array<{
  code: string;
  nativeName: string;
  persianName: string;
}> = SUPPORTED_TELEGRAM_LANGUAGES.map((l) => ({
  code: l.code,
  nativeName: l.nativeName,
  persianName: l.persianName,
}));

const DirectionalChevron: React.FC<{ isRtl?: boolean }> = ({ isRtl = true }) => (
  <svg
    viewBox="0 0 20 20"
    className={`w-4 h-4 text-[#8C9BBA] shrink-0 ${isRtl ? '' : 'rotate-180'}`}
    fill="none"
  >
    <path
      d="M12.5 5L7.5 10L12.5 15"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HamburgerMenuModal: React.FC<Props> = ({
  onClose,
  onOpenTutorial,
  onOpenOwnerPanel,
}) => {
  const {
    lang,
    username,
    telegramId,
    botOwnerConfig,
    hapticsEnabled,
    toggleHaptics,
    selectMenuLanguagePlaceholder,
    setTab,
    setCitySubScreen,
    addToast,
    redeemPromoCode,
  } = useGameStore();
  const [langExpanded, setLangExpanded] = useState(false);
  const [promoExpanded, setPromoExpanded] = useState(false);
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [showVideosModal, setShowVideosModal] = useState(false);
  const [expandedVideoId, setExpandedVideoId] = useState<string>('vid_1_economy');
  const [showGithubExportModal, setShowGithubExportModal] = useState(false);
  const [githubRepoInput, setGithubRepoInput] = useState('');
  const [githubTokenInput, setGithubTokenInput] = useState('');
  const [githubBranchInput, setGithubBranchInput] = useState('main');
  const [githubPushing, setGithubPushing] = useState(false);
  const [githubPushResult, setGithubPushResult] = useState<{
    ok: boolean;
    message: string;
    repoWebUrl?: string;
    commitSha?: string;
  } | null>(null);
  const [archiveDownloadingPart, setArchiveDownloadingPart] = useState<string | null>(null);
  const [archiveProgressText, setArchiveProgressText] = useState<string>('');
  const [archiveDownloadStatus, setArchiveDownloadStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleChunkedArchiveDownload = async (
    part: 'full' | 'code' | 'mice' | 'media'
  ) => {
    if (archiveDownloadingPart) return;
    setArchiveDownloadingPart(part);
    setArchiveDownloadStatus(null);
    setArchiveProgressText('در حال آماده‌سازی پکیج روی سرور...');

    try {
      const prepResp = await fetch('/api/github/prepare-archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ part }),
      });
      const prepData = await prepResp.json();
      if (!prepResp.ok || !prepData.ok || !prepData.totalBytes) {
        throw new Error(prepData.error || 'خطا در آماده‌سازی فایل روی سرور');
      }

      const totalBytes = Number(prepData.totalBytes);
      const filename = String(prepData.filename || `justrats-${part}.tar.gz`);
      const totalMb = (totalBytes / (1024 * 1024)).toFixed(2);

      const chunkSize = 6 * 1024 * 1024;
      const chunks: BlobPart[] = [];
      let receivedBytes = 0;

      while (receivedBytes < totalBytes) {
        const pct = Math.min(99, Math.round((receivedBytes / totalBytes) * 100));
        const recMb = (receivedBytes / (1024 * 1024)).toFixed(2);
        setArchiveProgressText(`در حال دانلود: ${recMb} از ${totalMb} مگابایت (${pct}٪)`);

        let buf: ArrayBuffer | null = null;
        let lastErr: Error | null = null;

        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            const chunkResp = await fetch('/api/github/fetch-archive-chunk', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                part,
                offset: receivedBytes,
                length: chunkSize,
              }),
            });

            if (!chunkResp.ok) {
              throw new Error(`خطا در دریافت قطعه فایل (کد ${chunkResp.status})`);
            }

            buf = await chunkResp.arrayBuffer();
            break;
          } catch (retryErr: unknown) {
            lastErr = retryErr instanceof Error ? retryErr : new Error('Chunk fetch failed');
            if (attempt < 3) {
              await new Promise((r) => window.setTimeout(r, 800 * attempt));
            }
          }
        }

        if (!buf) {
          throw lastErr || new Error('خطا در دریافت قطعه فایل');
        }

        if (buf.byteLength === 0) break;

        if (receivedBytes === 0 && buf.byteLength >= 2) {
          const header = new Uint8Array(buf, 0, 2);
          if (header[0] !== 0x1f || header[1] !== 0x8b) {
            throw new Error('فرمت باینری GZIP معتبر دریافت نشد؛ لطفاً یک بار صفحه را رفرش کنید.');
          }
        }

        chunks.push(buf);
        receivedBytes += buf.byteLength;
      }

      if (receivedBytes !== totalBytes || totalBytes < 50_000) {
        throw new Error('دانلود فایل ناقص ماند، لطفاً دوباره تلاش کنید.');
      }

      setArchiveProgressText(`۱۰۰٪ تکمیل شد (${totalMb} مگابایت) — در حال ذخیره...`);
      const finalBlob = new Blob(chunks, { type: 'application/gzip' });
      const blobUrl = URL.createObjectURL(finalBlob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);

      setArchiveDownloadStatus({
        ok: true,
        message: `✅ فایل ${filename} با حجم واقعی ${totalMb} مگابایت به صورت کامل دانلود شد!`,
      });
    } catch (err: unknown) {
      setArchiveDownloadStatus({
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : 'خطا در دانلود پکیج پروژه.',
      });
    } finally {
      setArchiveDownloadingPart(null);
      setArchiveProgressText('');
    }
  };

  const handleDirectGithubPush = async () => {
    if (!githubRepoInput.trim() || !githubTokenInput.trim()) {
      setGithubPushResult({
        ok: false,
        message: 'لطفاً آدرس مخزن گیت‌هاب (مثلاً username/repo) و توکن گیت‌هاب را وارد کنید.',
      });
      return;
    }
    setGithubPushing(true);
    setGithubPushResult(null);
    try {
      const resp = await fetch('/api/github/direct-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoUrl: githubRepoInput.trim(),
          githubToken: githubTokenInput.trim(),
          branch: githubBranchInput.trim() || 'main',
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.ok) {
        setGithubPushResult({
          ok: true,
          message: `✅ کل پروژه با موفقیت به گیت‌هاب شما (${data.repoSlug} - برنچ ${data.branch}) منتقل شد!`,
          repoWebUrl: data.repoWebUrl,
          commitSha: data.commitSha,
        });
      } else {
        setGithubPushResult({
          ok: false,
          message: data.error || 'خطا در ارسال به گیت‌هاب.',
        });
      }
    } catch {
      setGithubPushResult({
        ok: false,
        message: 'خطا در ارتباط با سرور برای ارسال به گیت‌هاب.',
      });
    } finally {
      setGithubPushing(false);
    }
  };

  const t = getTranslation(lang);
  const activeLangMeta = getLanguageMeta(lang);
  const isRtl = isRtlLanguage(lang);

  const envOwnerRaw =
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_OWNER ||
    botOwnerConfig?.envOwnerHandle ||
    DEFAULT_ENV_OWNER;

  const isOwnerUser =
    isAuthorizedBotOwner({
      username,
      telegramId,
      envOwnerRaw,
    }) && isAuthorizedNumericOwnerId(telegramId, envOwnerRaw);

  const handleCopyOrOpenTelegramHandle = (handle: string, label: string) => {
    const cleanHandle = handle.replace(/^@/, '').trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`@${cleanHandle}`).catch(() => {});
    }
    const tgWebApp = (
      window as unknown as {
        Telegram?: { WebApp?: { openTelegramLink?: (url: string) => void } };
      }
    ).Telegram?.WebApp;
    if (tgWebApp?.openTelegramLink && cleanHandle) {
      try {
        tgWebApp.openTelegramLink(`https://t.me/${cleanHandle}`);
      } catch {
        // Fallback to toast copy notification
      }
    }
    addToast(
      lang === 'fa'
        ? `آیدی ${label} (@${cleanHandle}) کپی شد!`
        : `${label} (@${cleanHandle}) copied!`,
      `https://t.me/${cleanHandle}`,
      'success'
    );
  };

  const handleRedeemPromo = async () => {
    const cleanCode = promoCodeInput.trim().toUpperCase();
    if (!cleanCode) return;
    const localRes = redeemPromoCode(cleanCode);
    if (localRes.ok) {
      setPromoFeedback({ ok: true, text: localRes.messageFa });
      setPromoCodeInput('');
      return;
    }
    // Check server-side promo code registry as fallback
    try {
      const response = await fetch('/api/promo/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telegramId, code: cleanCode }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        rewardCheese?: number;
        rewardStars?: number;
        promo?: { rewardCoins?: number };
        errorFa?: string;
        error?: string;
      };
      if (response.ok && data.ok) {
        const rewardCheese = Number(data.rewardCheese ?? data.promo?.rewardCoins ?? 0);
        const rewardStars = Number(data.rewardStars || 0);
        useGameStore.setState((s) => ({
          balanceCheese: s.balanceCheese + rewardCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + rewardCheese,
          starsSpentTotal: s.starsSpentTotal + rewardStars,
          redeemedPromoCodes: [...(s.redeemedPromoCodes || []), cleanCode],
        }));
        const msg =
          lang === 'fa'
            ? `🎉 کد هدیه ${cleanCode} ثبت شد! (+${rewardCheese.toLocaleString('en-US')} سکه)`
            : `🎉 Promo ${cleanCode} redeemed! (+${rewardCheese.toLocaleString('en-US')} Coins)`;
        setPromoFeedback({ ok: true, text: msg });
        addToast(msg, cleanCode, 'success');
        setPromoCodeInput('');
        return;
      }
      if (data?.errorFa) {
        setPromoFeedback({ ok: false, text: data.errorFa });
        return;
      }
    } catch {
      // Ignore network fallback error and show local validation message
    }
    setPromoFeedback({ ok: false, text: localRes.messageFa });
  };

  return (
    <div
      data-testid="hamburger-menu-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1.5px] select-none"
    >
      {/* Left-Anchored Drawer Menu under Header */}
      <div
        data-testid="hamburger-menu-drawer"
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="absolute top-[66px] left-0 w-[268px] sm:w-[280px] max-h-[calc(100vh-84px)] overflow-y-auto rounded-r-[18px] bg-[#212A3E] shadow-[12px_16px_45px_rgba(0,0,0,0.8)] border-y border-r border-white/10"
      >
        {/* ===================================================================
            GROUP 1: ویبره | زبان | امتیاز | آموزش | ویدیوهای آموزشی
            =================================================================== */}
        <div className="bg-[#32405B]">
          {/* ROW 1: ویبره (Vibrate Toggle) */}
          <div
            data-testid="menu-row-vibrate"
            onClick={() => toggleHaptics()}
            className="px-4 py-3 flex items-center justify-between border-b border-white/[0.08] cursor-pointer active:bg-white/5 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white/90 shrink-0" fill="none">
                <path
                  d="M8.5 3.5L12 1.8L15.5 3.5M6.5 6L12 3.6L17.5 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x="7.5"
                  y="7.5"
                  width="9"
                  height="9"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="M6.5 18L12 20.4L17.5 18M8.5 20.5L12 22.2L15.5 20.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_vibrate}</span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={hapticsEnabled}
              onClick={(e) => {
                e.stopPropagation();
                toggleHaptics();
              }}
              dir="rtl"
              className={`relative w-[46px] h-[25px] rounded-full transition-colors duration-200 p-[2.5px] flex items-center ${
                hapticsEnabled ? 'bg-[#FF981F]' : 'bg-[#4A5875]'
              }`}
            >
              <span
                className={`w-[20px] h-[20px] rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                  hapticsEnabled ? 'translate-x-0' : '-translate-x-[21px]'
                }`}
              />
            </button>
          </div>

          {/* ROW 2: زبان (15-Language Selector Accordion) */}
          <div className="border-b border-white/[0.08]">
            <button
              type="button"
              data-testid="menu-row-language"
              onClick={() => setLangExpanded((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
            >
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                  <path d="M12 3C6.48 3 2 6.58 2 11c0 2.13 1.05 4.07 2.75 5.5-.15 1.15-.68 2.46-1.57 3.44-.23.25-.03.66.31.61 1.89-.28 3.63-.98 4.86-1.78.84.15 1.73.23 2.65.23 5.52 0 10-3.58 10-8s-4.48-8-10-8zm-4 9c-.69 0-1.25-.56-1.25-1.25S7.31 9.5 8 9.5s1.25.56 1.25 1.25S8.69 12 8 12zm4 0c-.69 0-1.25-.56-1.25-1.25S11.31 9.5 12 9.5s1.25.56 1.25 1.25S12.69 12 12 12zm4 0c-.69 0-1.25-.56-1.25-1.25S15.31 9.5 16 9.5s1.25.56 1.25 1.25S16.69 12 16 12z" />
                </svg>
                <span className="text-[13.5px] font-bold text-white">{t.menu_language}</span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  data-testid="menu-active-language-badge"
                  className="text-[13px] font-bold text-amber-300"
                >
                  {activeLangMeta.nativeName}
                </span>
                <svg
                  viewBox="0 0 20 20"
                  className={`w-4 h-4 text-[#8C9BBA] transition-transform duration-200 ${
                    langExpanded ? 'rotate-180' : ''
                  }`}
                  fill="none"
                >
                  <path
                    d="M5 7.5L10 12.5L15 7.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </button>

            {/* Expandable List of All 15 Supported Telegram Languages */}
            {langExpanded && (
              <div
                data-testid="menu-language-list"
                className="bg-[#27334B] border-t border-white/[0.06] max-h-[220px] overflow-y-auto py-1"
              >
                {TOP_TELEGRAM_LANGUAGES.map((item) => {
                  const isCurrent = item.code === lang;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      data-testid={`lang-option-${item.code}`}
                      onClick={() => {
                        selectMenuLanguagePlaceholder(item.code);
                      }}
                      className={`w-full px-4 py-2 flex items-center justify-between text-xs transition ${
                        isCurrent
                          ? 'bg-amber-400/15 text-amber-300 font-black'
                          : 'text-slate-200 hover:bg-white/5 font-semibold'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {isCurrent && <span className="text-emerald-400 font-black">✓</span>}
                        <span>{item.persianName}</span>
                      </span>
                      <span dir="ltr" className="text-[11px] text-[#9BA9C6] font-bold">
                        {item.nativeName}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* ROW 3: امتیاز */}
          <button
            type="button"
            data-testid="menu-row-rating"
            onClick={() => {
              setTab('leaderboard');
              onClose();
            }}
            className="w-full px-4 py-3 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M12 2a6 6 0 100 12 6 6 0 000-12zm0 8.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5zm-3.6 4.6L7 22l5-2.6L17 22l-1.4-6.9a7.96 7.96 0 01-7.2 0z" />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_rating}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 4: آموزش */}
          <button
            type="button"
            data-testid="menu-row-tutorial"
            onClick={() => {
              onClose();
              if (onOpenTutorial) onOpenTutorial();
            }}
            className="w-full px-4 py-3 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 11.9 12 12.5 12 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z" />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_tutorial}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 5: ویدیوهای آموزشی */}
          <button
            type="button"
            data-testid="menu-row-videos"
            onClick={() => setShowVideosModal(true)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="none">
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="13"
                  rx="2.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path d="M10 8.2L15 10.5L10 12.8V8.2Z" fill="currentColor" />
                <path
                  d="M8 20H16M12 17V20"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_videos}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>
        </div>

        {/* Section Gap */}
        <div className="h-[8px] bg-[#212A3E]" />

        {/* ===================================================================
            GROUP 2: Airdrop | همکاری و سفیران | کد هدیه
            =================================================================== */}
        <div className="bg-[#32405B]">
          {/* ROW 6: Airdrop */}
          <button
            type="button"
            data-testid="menu-row-airdrop"
            onClick={() => {
              setTab('airdrop');
              onClose();
            }}
            className="w-full px-4 py-3 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M6.5 3h11L22 9l-10 12L2 9l4.5-6zm1.1 2L5.1 8.3h4.3L7.6 5zm8.8 0l-1.8 3.3h4.3L16.4 5zM9.6 5l-1 3.3h6.8L14.4 5H9.6zM4.6 10h4.9l1.7 7.6L4.6 10zm6.7 0h1.4L12 18.2 11.3 10zm3.2 0h4.9l-6.6 7.6L14.5 10z" />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_airdrop}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 7: همکاری و سفیران */}
          <button
            type="button"
            data-testid="menu-row-affiliate"
            onClick={() => {
              setTab('affiliate');
              onClose();
            }}
            className="w-full px-4 py-3 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="none">
                <path
                  d="M9 4.5H15L13.5 7.5H10.5L9 4.5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M6 15.5C6 11.2 8.5 7.5 12 7.5C15.5 7.5 18 11.2 18 15.5C18 18.8 15.8 20.5 12 20.5C8.2 20.5 6 18.8 6 15.5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="M12 11.2V16.8M13.5 12.5C13.5 11.8 12.8 11.4 12 11.4C11.2 11.4 10.5 11.8 10.5 12.5C10.5 13.8 13.5 13.5 13.5 14.9C13.5 15.6 12.8 16 12 16C11.2 16 10.5 15.6 10.5 14.9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_affiliate}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 7B: کد هدیه (Promo Code Redemption in Hamburger Menu) */}
          <div>
            <button
              type="button"
              data-testid="menu-row-promo-code"
              onClick={() => {
                setPromoExpanded((prev) => !prev);
                setPromoFeedback(null);
              }}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
            >
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-amber-300 shrink-0" fill="none">
                  <rect x="3" y="8" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M12 8V21M3 12H21" stroke="currentColor" strokeWidth="1.8" />
                  <path
                    d="M12 8C12 8 9 8 7.5 6C6 4 8.5 2.5 10.5 4.5C11.5 5.5 12 8 12 8ZM12 8C12 8 15 8 16.5 6C18 4 15.5 2.5 13.5 4.5C12.5 5.5 12 8 12 8Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-[13.5px] font-bold text-amber-300">{t.menu_promo_code}</span>
              </div>
              <svg
                viewBox="0 0 20 20"
                className={`w-4 h-4 text-[#8C9BBA] transition-transform duration-200 ${
                  promoExpanded ? 'rotate-180' : ''
                }`}
                fill="none"
              >
                <path
                  d="M5 7.5L10 12.5L15 7.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {promoExpanded && (
              <div
                data-testid="menu-promo-code-box"
                className="bg-[#27334B] border-t border-white/[0.06] px-3.5 py-3 space-y-2"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="hamburger-promo-code-input"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                    placeholder={t.menu_promo_placeholder}
                    className="flex-1 h-9 rounded-xl bg-[#182236] border border-white/15 px-2.5 text-xs font-mono-num font-black text-white text-center focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    data-testid="hamburger-promo-code-submit-btn"
                    onClick={() => void handleRedeemPromo()}
                    className="h-9 px-3.5 rounded-xl bg-[#FF981F] hover:bg-[#F58A07] text-[#172136] font-black text-xs shrink-0 transition active:scale-95"
                  >
                    {t.menu_promo_submit}
                  </button>
                </div>
                {promoFeedback && (
                  <div
                    data-testid="hamburger-promo-code-feedback"
                    className={`text-[11px] font-bold text-center ${
                      promoFeedback.ok ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {promoFeedback.text}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Section Gap */}
        <div className="h-[8px] bg-[#212A3E]" />

        {/* ===================================================================
            GROUP 3: کانال تلگرام ما | پشتیبانی | درباره ترجمه نادرست بگو
            =================================================================== */}
        <div className="bg-[#32405B]">
          {/* ROW 8: کانال تلگرام ما */}
          <button
            type="button"
            data-testid="menu-row-channel"
            onClick={() =>
              handleCopyOrOpenTelegramHandle(
                useGameStore.getState().botOwnerConfig?.officialChannelHandle || '@JustRats_Channel',
                t.menu_channel
              )
            }
            className="w-full px-3.5 py-2.5 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[13px] font-bold text-white leading-tight">{t.menu_channel}</span>
                <bdi dir="ltr" className="text-[10.5px] font-extrabold text-[#4796E5] tracking-wide mt-0.5">
                  {useGameStore.getState().botOwnerConfig?.officialChannelHandle || '@JustRats_Channel'}
                </bdi>
              </div>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 9: پشتیبانی */}
          <button
            type="button"
            data-testid="menu-row-support"
            onClick={() =>
              handleCopyOrOpenTelegramHandle(
                useGameStore.getState().botOwnerConfig?.supportAdminHandle || '@JustRats_Support',
                t.menu_support
              )
            }
            className="w-full px-3.5 py-2.5 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M12 2a9 9 0 00-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2a7 7 0 0114 0v2h-4v8h4v1h-7v2h6c1.66 0 3-1.34 3-3V11a9 9 0 00-9-9z" />
              </svg>
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[13px] font-bold text-white leading-tight">{t.menu_support}</span>
                <bdi dir="ltr" className="text-[10.5px] font-extrabold text-[#4796E5] tracking-wide mt-0.5">
                  {useGameStore.getState().botOwnerConfig?.supportAdminHandle || '@JustRats_Support'}
                </bdi>
              </div>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 10: درباره ترجمه نادرست بگو */}
          <button
            type="button"
            data-testid="menu-row-translation-feedback"
            onClick={() => handleCopyOrOpenTelegramHandle('@JustRats_Translate', t.menu_translation_feedback)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h3v4l4-4h9c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9H7V9h10v2zm-4 3H7v-2h6v2zm4-6H7V6h10v2z" />
              </svg>
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[13px] font-bold text-white leading-tight">
                  {t.menu_translation_feedback}
                </span>
                <bdi dir="ltr" className="text-[10.5px] font-extrabold text-[#4796E5] tracking-wide mt-0.5">
                  @JustRats_Translate
                </bdi>
              </div>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>
        </div>

        {/* ===================================================================
            GROUP 3.5: انتقال مستقیم به گیت‌هاب و دانلود کل سورس‌کد (Bypasses AI Studio Sync Bug)
            =================================================================== */}
        <div className="h-[8px] bg-[#212A3E]" />
        <div className="bg-[#32405B]">
          <button
            type="button"
            data-testid="menu-row-github-export"
            onClick={() => setShowGithubExportModal(true)}
            className="w-full px-3.5 py-3 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-[24px] h-[24px] rounded-[7px] bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-[13px] shrink-0">
                🚀
              </span>
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[13px] font-black text-emerald-300 leading-tight">
                  انتقال مستقیم به گیت‌هاب و دانلود کل سورس‌کد
                </span>
                <span className="text-[10.5px] font-bold text-[#9FB2D4] mt-0.5">
                  Push مستقیم از سرور لینوکس یا دانلود یک‌کلیکی فایل فشرده پروژه
                </span>
              </div>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>
        </div>

        {/* ===================================================================
            GROUP 4: پنل صاحب کل بات (Strictly visible ONLY to verified numeric owner ID)
            =================================================================== */}
        {isOwnerUser && (
          <>
            <div className="h-[8px] bg-[#212A3E]" />
            <div className="bg-[#32405B]">
              <button
                type="button"
                data-testid="menu-row-owner-panel"
                onClick={() => {
                  if (
                    !isAuthorizedBotOwner({ username, telegramId, envOwnerRaw }) ||
                    !isAuthorizedNumericOwnerId(telegramId, envOwnerRaw)
                  ) {
                    return;
                  }
                  onClose();
                  onOpenOwnerPanel?.();
                }}
                className="w-full px-3.5 py-3 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-[22px] h-[22px] rounded-[7px] bg-[#2492FF]/20 border border-[#2492FF]/40 flex items-center justify-center text-[13px] shrink-0">
                    🔒
                  </span>
                  <div className="flex flex-col items-start min-w-0">
                    <span className="text-[13px] font-black text-white leading-tight">
                      {t.menu_owner_panel}
                    </span>
                    <span className="text-[10.5px] font-bold text-[#8FA0BF] mt-0.5">
                      {t.menu_owner_subtitle}
                    </span>
                  </div>
                </div>
                <DirectionalChevron isRtl={isRtl} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* =====================================================================
          MODAL: انتقال مستقیم به گیت‌هاب و دانلود کل پروژه (DIRECT GIT PUSH & ARCHIVE)
          ===================================================================== */}
      {showGithubExportModal && (
        <div
          data-testid="github-direct-export-modal"
          dir="rtl"
          onClick={(e) => {
            e.stopPropagation();
            setShowGithubExportModal(false);
          }}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] rounded-t-[26px] sm:rounded-[26px] bg-[#1E293B] border-t sm:border border-white/15 flex flex-col overflow-hidden shadow-2xl text-white"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-[#0F172A] border-b border-white/10 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-lg">
                  🚀
                </div>
                <div className="text-right">
                  <h3 className="text-[14.5px] font-black text-white">
                    انتقال مستقیم به گیت‌هاب و دانلود سورس‌کد
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    دور زدن محدودیت دکمه Sync خود AI Studio با Git مستقیم سرور
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGithubExportModal(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 text-white/85 hover:text-white text-xs font-black"
              >
                ✕
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto flex-1 text-right">
              {/* OPTION 1: CHUNKED POST FULL ARCHIVE DOWNLOAD (IMMUNE TO 10KB SW/IFRAME BUG) */}
              <div className="rounded-2xl bg-[#0F172A] border border-sky-400/30 p-3.5 space-y-2.5">
                <div className="text-[13px] font-black text-sky-300">
                  روش ۱: دانلود تضمینی کل پروژه (تکه‌بندی‌شده بدون محدودیت حجم)
                </div>
                <p className="text-[11.5px] font-medium text-slate-300 leading-relaxed">
                  دانلود از طریق استریم مستقیم <code dir="ltr" className="text-amber-300">POST Chunked</code> انجام می‌شود تا Service Worker یا سقف ۳۲ مگابایتی سرور فایل را به ۱۰ کیلوبایت تبدیل نکند:
                </p>

                <button
                  type="button"
                  disabled={Boolean(archiveDownloadingPart)}
                  onClick={() => handleChunkedArchiveDownload('full')}
                  data-testid="download-full-project-archive-btn"
                  className="w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-black text-[12.5px] flex items-center justify-center gap-2 transition shadow-lg"
                >
                  <span>
                    {archiveDownloadingPart === 'full'
                      ? `⏳ ${archiveProgressText}`
                      : '📦 دانلود یک‌جای کل پروژه (~۲۸ مگابایت - کامل)'}
                  </span>
                </button>

                {/* Modular Split Downloads for Fast / Separate Extraction */}
                <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                  <div className="text-[10.5px] font-bold text-slate-400">
                    یا دانلود به صورت ۳ پارت مجزا (سریع‌تر):
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      type="button"
                      disabled={Boolean(archiveDownloadingPart)}
                      onClick={() => handleChunkedArchiveDownload('code')}
                      className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-sky-200 font-bold text-[11.5px] flex items-center justify-between transition border border-white/10"
                    >
                      <span>💻 پارت ۱: کل سورس‌کد فرانت‌اند + سرور + مستندات</span>
                      <span dir="ltr" className="text-amber-300 font-mono text-[11px]">~1.2 MB</span>
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(archiveDownloadingPart)}
                      onClick={() => handleChunkedArchiveDownload('mice')}
                      className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-sky-200 font-bold text-[11.5px] flex items-center justify-between transition border border-white/10"
                    >
                      <span>🐭 پارت ۲: پک کامل ۱۱۳ اسکین سه‌بعدی (assets/mice)</span>
                      <span dir="ltr" className="text-amber-300 font-mono text-[11px]">~11.8 MB</span>
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(archiveDownloadingPart)}
                      onClick={() => handleChunkedArchiveDownload('media')}
                      className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-sky-200 font-bold text-[11.5px] flex items-center justify-between transition border border-white/10"
                    >
                      <span>🌆 پارت ۳: ۶۰ پس‌زمینه + شهر + کارت‌ها + جعبه‌ها</span>
                      <span dir="ltr" className="text-amber-300 font-mono text-[11px]">~15.5 MB</span>
                    </button>
                  </div>
                </div>

                {archiveProgressText && (
                  <div className="rounded-xl bg-sky-950/70 border border-sky-400/40 p-2.5 text-[11.5px] font-bold text-sky-200 text-center">
                    ⏳ {archiveProgressText}
                  </div>
                )}

                {archiveDownloadStatus && (
                  <div
                    className={`rounded-xl p-2.5 text-[11.5px] font-bold leading-relaxed border ${
                      archiveDownloadStatus.ok
                        ? 'bg-emerald-950/70 border-emerald-400/40 text-emerald-200'
                        : 'bg-rose-950/70 border-rose-400/40 text-rose-200'
                    }`}
                  >
                    {archiveDownloadStatus.message}
                  </div>
                )}
              </div>

              {/* OPTION 2: DIRECT GIT PUSH FROM CONTAINER TO USER'S GITHUB */}
              <div className="rounded-2xl bg-[#0F172A] border border-emerald-400/30 p-3.5 space-y-3">
                <div className="text-[13px] font-black text-emerald-300">
                  روش ۲: Push مستقیم و خودکار از همین سرور به گیت‌هاب شما
                </div>
                <p className="text-[11.5px] font-medium text-slate-300 leading-relaxed">
                  اگر دکمه Sync بالای AI Studio کار نمی‌کند، آدرس مخزن گیت‌هاب و توکن خود را در زیر وارد کنید تا سرور لینوکس مستقیماً با دستور <code dir="ltr" className="text-amber-300">git push</code> کل پروژه را به گیت‌هاب شما بفرستد:
                </p>

                <div className="space-y-2">
                  <label className="block text-[11px] font-bold text-slate-300">
                    ۱. آدرس یا نام مخزن گیت‌هاب (Repository):
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={githubRepoInput}
                    onChange={(e) => setGithubRepoInput(e.target.value)}
                    placeholder="https://github.com/username/justrats.git"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-[12px] font-mono focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-bold text-slate-300">
                    ۲. توکن گیت‌هاب (Personal Access Token با دسترسی repo):
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    value={githubTokenInput}
                    onChange={(e) => setGithubTokenInput(e.target.value)}
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-[12px] font-mono focus:outline-none focus:border-emerald-400"
                  />
                  <div className="text-[10.5px] text-slate-400 leading-relaxed">
                    راهنمای ساخت توکن در گیت‌هاب: وارد <b dir="ltr">GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)</b> شوید، روی <b dir="ltr">Generate new token (classic)</b> بزنید، تیک <b dir="ltr">repo</b> را فعال کنید و کد <b dir="ltr">ghp_...</b> را اینجا قرار دهید.
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-slate-300">
                    ۳. نام برنچ مقصد (Branch):
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={githubBranchInput}
                    onChange={(e) => setGithubBranchInput(e.target.value)}
                    placeholder="main"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-white text-[12px] font-mono focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <button
                  type="button"
                  disabled={githubPushing}
                  onClick={handleDirectGithubPush}
                  data-testid="direct-github-push-submit-btn"
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black text-[12.5px] flex items-center justify-center gap-2 transition shadow-lg"
                >
                  {githubPushing
                    ? '⏳ در حال بسته‌بندی و Push مستقیم به گیت‌هاب...'
                    : '🚀 ارسال مستقیم کل پروژه به گیت‌هاب (Direct Git Push)'}
                </button>

                {githubPushResult && (
                  <div
                    className={`rounded-xl p-3 text-[11.5px] font-bold leading-relaxed border ${
                      githubPushResult.ok
                        ? 'bg-emerald-950/70 border-emerald-400/40 text-emerald-200'
                        : 'bg-rose-950/70 border-rose-400/40 text-rose-200'
                    }`}
                  >
                    <div>{githubPushResult.message}</div>
                    {githubPushResult.repoWebUrl && (
                      <div className="mt-1.5">
                        <a
                          href={githubPushResult.repoWebUrl}
                          target="_blank"
                          rel="noreferrer"
                          dir="ltr"
                          className="underline text-amber-300 break-all"
                        >
                          {githubPushResult.repoWebUrl}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL: ویدیوهای آموزشی و دوره‌های استراتژی (6 UP-TO-DATE EPISODES)
          ===================================================================== */}
      {showVideosModal && (
        <div
          data-testid="educational-videos-modal"
          dir="rtl"
          onClick={(e) => {
            e.stopPropagation();
            setShowVideosModal(false);
          }}
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[88dvh] rounded-t-[26px] sm:rounded-[26px] bg-[#202B43] border-t sm:border border-white/15 flex flex-col overflow-hidden shadow-2xl text-white"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-[#182236] border-b border-white/10 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#2492FF]/20 border border-[#2492FF]/40 flex items-center justify-center text-lg">
                  🎬
                </div>
                <div className="text-right">
                  <h3 className="text-[15px] font-black text-white">
                    ویدیوهای آموزشی و استراتژی JustRats
                  </h3>
                  <p className="text-[11px] font-bold text-[#8FA0BF]">
                    ۶ دوره کامل تسلط بر اقتصاد ۱ ساله، بورس، مورس و ایردراپ
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="close-videos-modal-btn"
                onClick={() => setShowVideosModal(false)}
                className="w-8 h-8 rounded-xl bg-[#2D3954] text-white/85 hover:text-white text-xs font-black"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Episodes List */}
            <div className="p-3.5 space-y-2.5 overflow-y-auto flex-1">
              {EDUCATIONAL_VIDEOS_CATALOG.map((vid) => {
                const isExpanded = expandedVideoId === vid.id;
                return (
                  <div
                    key={vid.id}
                    className={`rounded-[16px] border transition ${
                      isExpanded
                        ? 'bg-[#293755] border-[#2492FF]/50 shadow-lg'
                        : 'bg-[#182236] border-white/[0.07]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedVideoId(isExpanded ? '' : vid.id)}
                      className="w-full p-3.5 flex items-center justify-between gap-3 text-right"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#11192B] border border-white/10 flex items-center justify-center shrink-0 text-[#38BDF8]">
                          ▶
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[10.5px] font-extrabold text-amber-300">
                            <span>{vid.episode}</span>
                            <span>•</span>
                            <span dir="ltr">{vid.duration}</span>
                          </div>
                          <div className="text-[13px] font-black text-white mt-0.5 truncate">
                            {vid.titleFa}
                          </div>
                        </div>
                      </div>
                      <svg
                        viewBox="0 0 20 20"
                        className={`w-4 h-4 text-[#8FA0BF] shrink-0 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        fill="none"
                      >
                        <path
                          d="M5 7.5L10 12.5L15 7.5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    {isExpanded && (
                      <div className="px-3.5 pb-3.5 pt-1 border-t border-white/[0.07] space-y-2.5 text-right">
                        <p className="text-[12px] font-semibold text-[#DCE6F7] leading-relaxed">
                          {vid.summaryFa}
                        </p>
                        <div className="rounded-xl bg-[#151E31] p-2.5 space-y-1.5">
                          <div className="text-[11px] font-black text-amber-300">
                            نکات کلیدی این ویدیو:
                          </div>
                          {vid.highlightsFa.map((hl, i) => (
                            <div
                              key={i}
                              className="text-[11.5px] font-medium text-white/90 leading-relaxed flex items-start gap-1.5"
                            >
                              <span className="text-emerald-400 font-black">•</span>
                              <span>{hl}</span>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setTab(vid.targetTab);
                            if (vid.targetCitySub) {
                              setCitySubScreen(vid.targetCitySub);
                            }
                            setShowVideosModal(false);
                            onClose();
                          }}
                          className="w-full py-2.5 rounded-xl bg-[#2492FF] hover:bg-[#1B84EC] text-white font-black text-[12px] transition shadow"
                        >
                          {vid.actionLabelFa} ←
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
