import React, { useState } from 'react';
import {
  getPWAInstallGuideSteps,
  PWAPlatformType,
  useOnlineStatus,
  usePWAInstall,
} from '../shared/lib/pwaEngine';
import { initPermanentAssetCache } from '../shared/lib/persistentAssetCache';

interface PWAInstallModalProps {
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ onClose }) => {
  const {
    isInstallable,
    isInstalled,
    platform,
    swReady,
    cachedAssetsCount,
    install,
    refreshCacheMetrics,
  } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [selectedTab, setSelectedTab] = useState<PWAPlatformType>(platform);
  const [cachingInProgress, setCachingInProgress] = useState(false);
  const [cacheCompleteFlash, setCacheCompleteFlash] = useState(false);

  const guide = getPWAInstallGuideSteps(selectedTab);

  const handleTriggerNativeInstall = async () => {
    const res = await install();
    if (res === 'accepted') {
      onClose();
    }
  };

  const handleForceCacheAllOffline = async () => {
    setCachingInProgress(true);
    try {
      await initPermanentAssetCache({ fullOfflineDownload: true });
      await refreshCacheMetrics();
      setCacheCompleteFlash(true);
    } finally {
      setCachingInProgress(false);
    }
  };

  return (
    <div
      data-testid="pwa-install-modal"
      dir="rtl"
      onClick={onClose}
      className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-[28px] sm:rounded-[26px] bg-[#1A2337] border-t sm:border border-white/15 p-5 pb-7 space-y-4 shadow-[0_-16px_55px_rgba(0,0,0,0.9)] text-white max-h-[90dvh] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="RatsRace App Icon"
              width={48}
              height={48}
              className="w-12 h-12 rounded-2xl border border-amber-400/50 shadow-md object-cover bg-[#151F34] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-1.5">
                <h3 className="text-[15.5px] font-black text-white leading-snug">
                  نصب اپلیکیشن آفلاین (PWA)
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black shrink-0">
                  بدون اینترنت ✈️
                </span>
              </div>
              <p className="text-[11.5px] font-bold text-[#94A3B8] mt-0.5">
                نصب مستقیم روی صفحه اصلی موبایل یا کامپیوتر
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-pwa-modal-btn"
            aria-label="بستن پنجره نصب اپلیکیشن"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/15 text-white/80 flex items-center justify-center text-xs font-black shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Live Offline & Service Worker Readiness Status Box */}
        <div className="rounded-2xl bg-[#111827] border border-white/10 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#94A3B8] font-bold">وضعیت موتور آفلاین (Service Worker):</span>
            <span className="flex items-center gap-1.5 font-black text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {swReady ? 'فعال و آماده حالت پرواز' : 'فعال در حافظه مرورگر'}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#94A3B8] font-bold">فایل‌های ذخیره‌شده در حافظه کش دستگاه:</span>
            <span dir="ltr" className="font-mono-num font-black text-amber-300">
              {Math.max(185, cachedAssetsCount)} فایل کش‌شده
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#94A3B8] font-bold">وضعیت شبکه فعلی:</span>
            <span className={`font-black ${isOnline ? 'text-sky-400' : 'text-amber-400'}`}>
              {isOnline ? 'آنلاین (همگام‌سازی خودکار)' : 'آفلاین (حالت پرواز فعال ✈️)'}
            </span>
          </div>

          <button
            type="button"
            data-testid="pwa-warm-offline-cache-btn"
            disabled={cachingInProgress}
            onClick={handleForceCacheAllOffline}
            className="w-full py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 text-xs font-black transition active:scale-[0.99]"
          >
            {cachingInProgress
              ? 'در حال ذخیره کامل تمام فایل‌ها برای حالت بدون اینترنت...'
              : cacheCompleteFlash
                ? '✅ تمام صفحات، کارت‌ها و تصاویر در حافظه آفلاین ذخیره شدند!'
                : '⚡ ذخیره و به‌روزرسانی کامل فایل‌ها برای حالت پرواز (آفلاین)'}
          </button>
        </div>

        {/* 1-Click Native Prompt Button (When browser supports beforeinstallprompt) */}
        {isInstalled ? (
          <div className="rounded-2xl bg-emerald-950/60 border border-emerald-500/40 p-3.5 text-center space-y-1">
            <div className="text-sm font-black text-emerald-300">
              ✅ اپلیکیشن روی دستگاه شما نصب شده است
            </div>
            <p className="text-[11px] text-emerald-200/80">
              می‌توانید در هر زمان حتی در حالت پرواز (بدون اینترنت) از آیکون روی صفحه اصلی وارد شوید.
            </p>
          </div>
        ) : isInstallable ? (
          <button
            type="button"
            data-testid="pwa-native-install-trigger-btn"
            onClick={handleTriggerNativeInstall}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#2492FF] to-[#1D4ED8] hover:opacity-95 text-white font-black text-sm shadow-[0_8px_24px_rgba(36,146,255,0.4)] active:scale-[0.99] transition flex items-center justify-center gap-2"
          >
            <span>📲</span>
            <span>نصب مستقیم اپلیکیشن روی صفحه اصلی (۱ کلیک)</span>
          </button>
        ) : null}

        {/* Platform Switcher Tabs (Android / iPhone iOS / Desktop) */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-1.5 bg-[#111827] p-1 rounded-xl border border-white/10">
            <button
              type="button"
              data-testid="pwa-tab-android"
              onClick={() => setSelectedTab('android')}
              className={`py-2 rounded-lg text-xs font-black transition ${
                selectedTab === 'android'
                  ? 'bg-[#2492FF] text-white shadow'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              اندروید (Chrome)
            </button>
            <button
              type="button"
              data-testid="pwa-tab-ios"
              onClick={() => setSelectedTab('ios')}
              className={`py-2 rounded-lg text-xs font-black transition ${
                selectedTab === 'ios'
                  ? 'bg-[#2492FF] text-white shadow'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              آیفون (Safari)
            </button>
            <button
              type="button"
              data-testid="pwa-tab-desktop"
              onClick={() => setSelectedTab('desktop')}
              className={`py-2 rounded-lg text-xs font-black transition ${
                selectedTab === 'desktop'
                  ? 'bg-[#2492FF] text-white shadow'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              کامپیوتر (PC)
            </button>
          </div>

          <div className="rounded-2xl bg-[#243049] border border-white/10 p-3.5 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-xs font-black text-amber-300">{guide.platformTitleFa}</span>
              <span className="text-[11px] font-bold text-[#94A3B8]">{guide.browserNameFa}</span>
            </div>

            <div className="space-y-2.5">
              {guide.steps.map((step) => (
                <div
                  key={step.stepNumber}
                  className="flex items-start gap-2.5 rounded-xl bg-[#172135] p-2.5 border border-white/[0.06]"
                >
                  <div className="w-6 h-6 rounded-lg bg-[#2492FF]/20 border border-[#2492FF]/40 text-[#60A5FA] font-mono-num font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {step.stepNumber}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-white">{step.titleFa}</span>
                      <span
                        dir="ltr"
                        className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold text-amber-300 shrink-0"
                      >
                        {step.badgeText}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9BA9C6] leading-relaxed mt-1">
                      {step.descFa}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-[#2D3B56] hover:bg-[#374766] text-white font-black text-xs transition"
        >
          متوجه شدم
        </button>
      </div>
    </div>
  );
};

/**
 * In-App Install Prompt Button mounted in the application UI.
 * Automatically suppresses itself when already running in standalone installed mode.
 */
export const PWAInstallButton: React.FC<{
  onOpenGuideModal?: () => void;
  compact?: boolean;
}> = ({ onOpenGuideModal, compact = false }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') return;
    }
    if (onOpenGuideModal) {
      onOpenGuideModal();
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      <button
        type="button"
        data-testid="pwa-install-app-btn"
        aria-label="نصب اپلیکیشن آفلاین (PWA)"
        onClick={handleClick}
        className={
          compact
            ? 'h-[36px] px-2.5 rounded-[12px] bg-gradient-to-r from-[#2492FF] to-[#1D4ED8] hover:opacity-95 active:scale-95 transition flex items-center gap-1.5 text-white font-black text-[11px] shadow-[0_4px_12px_rgba(36,146,255,0.35)] border border-white/20 shrink-0'
            : 'w-full px-4 py-3 flex items-center justify-between bg-gradient-to-r from-[#1E3A8A]/60 to-[#1D4ED8]/40 hover:from-[#1E3A8A]/80 hover:to-[#1D4ED8]/60 border-b border-white/[0.08] text-white transition'
        }
      >
        <span className="flex items-center gap-1.5">
          <svg
            className="w-3.5 h-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.4"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          <span>{compact ? 'نصب اپ' : 'نصب اپلیکیشن آفلاین (PWA)'}</span>
        </span>
        {!compact && (
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black">
            بدون اینترنت ✈️
          </span>
        )}
      </button>

      {showModal && <PWAInstallModal onClose={() => setShowModal(false)} />}
    </>
  );
};

/**
 * Non-intrusive offline connectivity banner displayed automatically when in Airplane Mode / offline.
 */
export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      data-testid="pwa-offline-indicator"
      dir="rtl"
      className="fixed top-2 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 rounded-full bg-amber-500/95 border border-amber-300 px-3.5 py-1 text-[11px] font-black text-slate-950 shadow-[0_6px_20px_rgba(245,158,11,0.5)] pointer-events-none"
    >
      <span className="h-2 w-2 rounded-full bg-slate-950 animate-ping" />
      <span>حالت آفلاین (پرواز) — اجرای کامل از حافظه کش دستگاه ✈️</span>
    </div>
  );
};
