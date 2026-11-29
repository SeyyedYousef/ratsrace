import { useCallback, useEffect, useState } from 'react';

export type PWAPlatformType = 'ios' | 'android' | 'desktop';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface PWAInstallInstructionStep {
  stepNumber: number;
  titleFa: string;
  descFa: string;
  badgeText: string;
}

/**
 * Pure platform detector from userAgent string for deterministic testing.
 */
export function detectPWAPlatform(userAgent: string): PWAPlatformType {
  const ua = (userAgent || '').toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) {
    return 'ios';
  }
  if (/android/.test(ua)) {
    return 'android';
  }
  return 'desktop';
}

/**
 * Pure detector for whether the app is currently running in standalone installed PWA mode.
 */
export function evaluateIsStandaloneInstalled(params: {
  matchMediaStandalone: boolean;
  navigatorStandalone?: boolean;
  referrer?: string;
}): boolean {
  if (params.matchMediaStandalone) return true;
  if (params.navigatorStandalone === true) return true;
  if (typeof params.referrer === 'string' && params.referrer.includes('android-app://')) {
    return true;
  }
  return false;
}

/**
 * Returns step-by-step localized Persian installation instructions for the detected platform.
 */
export function getPWAInstallGuideSteps(platform: PWAPlatformType): {
  platformTitleFa: string;
  browserNameFa: string;
  steps: PWAInstallInstructionStep[];
} {
  if (platform === 'ios') {
    return {
      platformTitleFa: 'نصب روی آیفون و آیپد (iOS Safari)',
      browserNameFa: 'مرورگر Safari آیفون',
      steps: [
        {
          stepNumber: 1,
          titleFa: 'زدن دکمه Share (اشتراک‌گذاری)',
          descFa: 'در نوار پایین مرورگر Safari روی آیکون اشتراک‌گذاری (مربع با فلش رو به بالا) بزنید.',
          badgeText: 'Share ⬆️',
        },
        {
          stepNumber: 2,
          titleFa: 'انتخاب گزینه Add to Home Screen',
          descFa: 'منو را کمی به بالا بکشید و گزینه «Add to Home Screen» (افزودن به صفحه اصلی) را انتخاب کنید.',
          badgeText: 'Add to Home Screen ➕',
        },
        {
          stepNumber: 3,
          titleFa: 'تایید نصب (Add) و اجرای آفلاین',
          descFa: 'در گوشه بالا روی «Add» بزنید. اپ با آیکون اختصاصی روی صفحه اصلی گوشی نصب شده و حتی در حالت پرواز (بدون اینترنت) کار می‌کند.',
          badgeText: 'Add ✅',
        },
      ],
    };
  }

  if (platform === 'android') {
    return {
      platformTitleFa: 'نصب روی گوشی اندروید (Chrome)',
      browserNameFa: 'مرورگر Google Chrome',
      steps: [
        {
          stepNumber: 1,
          titleFa: 'باز کردن منوی سه نقطه (⋮) مرورگر',
          descFa: 'در گوشه بالای مرورگر Chrome روی آیکون سه نقطه (⋮) بزنید.',
          badgeText: 'منوی ⋮',
        },
        {
          stepNumber: 2,
          titleFa: 'انتخاب Install App یا Add to Home screen',
          descFa: 'گزینه «Install app» (نصب برنامه) یا «Add to Home screen» (افزودن به صفحه اصلی) را لمس کنید.',
          badgeText: 'Install App 📲',
        },
        {
          stepNumber: 3,
          titleFa: 'اجرای تمام‌صفحه و ۱۰۰٪ آفلاین',
          descFa: 'اپلیکیشن دقیقاً مانند یک برنامه بومی روی صفحه اصلی گوشی نصب می‌شود و تمام فایل‌ها برای استفاده بدون اینترنت کش می‌شوند.',
          badgeText: 'آماده پرواز ✈️',
        },
      ],
    };
  }

  return {
    platformTitleFa: 'نصب روی کامپیوتر / لپ‌تاپ (Chrome / Edge)',
    browserNameFa: 'مرورگر دسکتاپ',
    steps: [
      {
        stepNumber: 1,
        titleFa: 'کلیک روی آیکون نصب در نوار آدرس',
        descFa: 'در سمت راست نوار آدرس مرورگر (Address Bar) روی آیکون نصب (مانیتور با فلش دانلود) کلیک کنید.',
        badgeText: 'Address Bar 🖥️',
      },
      {
        stepNumber: 2,
        titleFa: 'تایید دکمه Install',
        descFa: 'در پنجره بازشده روی دکمه «Install» کلیک کنید تا اپ در پنجره مستقل دسکتاپ باز شود.',
        badgeText: 'Install ✅',
      },
      {
        stepNumber: 3,
        titleFa: 'ذخیره خودکار در حافظه کش آفلاین',
        descFa: 'تمام صفحات، کارت‌ها و تصاویر در حافظه مرورگر ذخیره می‌شوند و بدون اینترنت هم در دسترس هستند.',
        badgeText: 'کش آفلاین ⚡',
      },
    ],
  };
}

/**
 * React hook for managing PWA installation (`beforeinstallprompt`), standalone detection,
 * platform detection, and offline Service Worker cache warming.
 */
export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [platform, setPlatform] = useState<PWAPlatformType>('desktop');
  const [swReady, setSwReady] = useState<boolean>(false);
  const [cachedAssetsCount, setCachedAssetsCount] = useState<number>(0);

  const refreshCacheMetrics = useCallback(async () => {
    if (typeof window === 'undefined' || !('caches' in window)) return;
    try {
      const keys = await window.caches.keys();
      let total = 0;
      for (const k of keys) {
        const c = await window.caches.open(k);
        const reqs = await c.keys();
        total += reqs.length;
      }
      setCachedAssetsCount(total);
    } catch {
      // Ignore in restricted storage contexts
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isStandalone = evaluateIsStandaloneInstalled({
      matchMediaStandalone: window.matchMedia?.('(display-mode: standalone)')?.matches ?? false,
      navigatorStandalone: (window.navigator as unknown as { standalone?: boolean }).standalone,
      referrer: document.referrer,
    });
    setIsInstalled(isStandalone);
    setPlatform(detectPWAPlatform(window.navigator.userAgent));

    if ('serviceWorker' in window.navigator) {
      window.navigator.serviceWorker.ready
        .then(() => {
          setSwReady(true);
          refreshCacheMetrics();
        })
        .catch(() => {});
    }
    refreshCacheMetrics();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [refreshCacheMetrics]);

  const install = useCallback(async (): Promise<'accepted' | 'dismissed' | 'manual_guide'> => {
    if (!deferredPrompt) {
      return 'manual_guide';
    }
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        return 'accepted';
      }
      return 'dismissed';
    } catch {
      return 'manual_guide';
    }
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
     isIOS: platform === 'ios',
    platform,
    swReady,
    cachedAssetsCount,
    install,
    refreshCacheMetrics,
  };
}

/**
 * React hook tracking live online/offline status (`navigator.onLine`).
 */
export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
