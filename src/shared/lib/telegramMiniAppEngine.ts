import type { CitySubScreen, NavTab } from '../../entities/user/model/useGameStore';

export interface TelegramChromeColors {
  headerColor: string;
  backgroundColor: string;
  bottomBarColor: string;
}

export interface TelegramWebAppClient {
  version?: string;
  platform?: string;
  initData?: string;
  isExpanded?: boolean;
  isVerticalSwipesEnabled?: boolean;
  isClosingConfirmationEnabled?: boolean;
  isVersionAtLeast?: (version: string) => boolean;
  ready?: () => void;
  expand?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  setBottomBarColor?: (color: string) => void;
  disableVerticalSwipes?: () => void;
  enableVerticalSwipes?: () => void;
  enableClosingConfirmation?: () => void;
  disableClosingConfirmation?: () => void;
  openTelegramLink?: (url: string) => void;
  openLink?: (url: string, options?: { try_instant_view?: boolean }) => void;
  openInvoice?: (url: string, callback?: (status: string) => void) => void;
  shareToStory?: (
    mediaUrl: string,
    params?: {
      text?: string;
      widget_link?: { url: string; name?: string };
    }
  ) => void;
  addToHomeScreen?: () => void;
  checkHomeScreenStatus?: (callback: (status: string) => void) => void;
  HapticFeedback?: {
    impactOccurred?: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred?: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged?: () => void;
  };
  BackButton?: {
    isVisible?: boolean;
    show?: () => void;
    hide?: () => void;
    onClick?: (cb: () => void) => void;
    offClick?: (cb: () => void) => void;
  };
  SettingsButton?: {
    isVisible?: boolean;
    show?: () => void;
    hide?: () => void;
    onClick?: (cb: () => void) => void;
    offClick?: (cb: () => void) => void;
  };
  CloudStorage?: {
    setItem?: (key: string, value: string, callback?: (err: Error | null, stored?: boolean) => void) => void;
    getItem?: (key: string, callback: (err: Error | null, value?: string) => void) => void;
  };
}

const LEVEL_HEADER_PALETTE: Record<number, string> = {
  1: '#090F16',
  2: '#0B131E',
  3: '#0D1726',
  4: '#0F1B2E',
  5: '#111E34',
  6: '#141B33',
  7: '#171832',
  8: '#1A162F',
  9: '#1D152B',
  10: '#1F1726',
  11: '#211920',
  12: '#231A1B',
  13: '#1B162A',
  14: '#1E180D',
};

/**
 * Resolves the exact Telegram Mini App native top header bar, background, and bottom bar colors
 * based on the current active tab, city district, Morse cipher mode, and character level.
 */
export function resolveTelegramChromeColors(params: {
  activeTab: NavTab;
  citySubScreen?: CitySubScreen;
  morseModeActive?: boolean;
  characterLevel?: number;
  isSplashVisible?: boolean;
}): TelegramChromeColors {
  const {
    activeTab,
    citySubScreen = 'hub',
    morseModeActive = false,
    characterLevel = 1,
    isSplashVisible = false,
  } = params;

  const bottomBarColor = '#111A2E';

  if (isSplashVisible) {
    return {
      headerColor: '#070B12',
      backgroundColor: '#070B12',
      bottomBarColor: '#070B12',
    };
  }

  if (activeTab === 'mining') {
    if (morseModeActive) {
      return {
        headerColor: '#2A0A12',
        backgroundColor: '#19060B',
        bottomBarColor,
      };
    }
    const clampedLevel = Math.max(1, Math.min(14, Math.floor(characterLevel || 1)));
    const levelHeader = LEVEL_HEADER_PALETTE[clampedLevel] || '#090F16';
    return {
      headerColor: levelHeader,
      backgroundColor: '#090F16',
      bottomBarColor,
    };
  }

  if (activeTab === 'city') {
    switch (citySubScreen) {
      case 'hub':
        return {
          headerColor: '#0D1B2A',
          backgroundColor: '#0D1B2A',
          bottomBarColor,
        };
      case 'investments':
        return {
          headerColor: '#131E33',
          backgroundColor: '#151F34',
          bottomBarColor,
        };
      case 'skins':
        return {
          headerColor: '#181632',
          backgroundColor: '#151F34',
          bottomBarColor,
        };
      case 'hype':
        return {
          headerColor: '#1A1433',
          backgroundColor: '#151F34',
          bottomBarColor,
        };
      case 'pvp':
        return {
          headerColor: '#24121E',
          backgroundColor: '#151F34',
          bottomBarColor,
        };
      case 'lucky_box':
        return {
          headerColor: '#1E192E',
          backgroundColor: '#151F34',
          bottomBarColor,
        };
      case 'communities':
        return {
          headerColor: '#112238',
          backgroundColor: '#151F34',
          bottomBarColor,
        };
      default:
        return {
          headerColor: '#151F34',
          backgroundColor: '#151F34',
          bottomBarColor,
        };
    }
  }

  if (activeTab === 'airdrop') {
    return {
      headerColor: '#181E36',
      backgroundColor: '#151F34',
      bottomBarColor,
    };
  }

  if (activeTab === 'profile') {
    return {
      headerColor: '#0F172A',
      backgroundColor: '#0F172A',
      bottomBarColor,
    };
  }

  // improve, friends, quests, leaderboard, affiliate
  return {
    headerColor: '#151F34',
    backgroundColor: '#151F34',
    bottomBarColor,
  };
}

export function getTelegramWebAppClient(): TelegramWebAppClient | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { Telegram?: { WebApp?: TelegramWebAppClient } }).Telegram?.WebApp;
}

/**
 * Applies the dynamic header, background, and bottom bar colors to the Telegram Mini App native chrome
 * and updates the document <meta name="theme-color"> tag in sync.
 */
export function applyTelegramChromeColors(
  colors: TelegramChromeColors,
  tgClient?: TelegramWebAppClient
): void {
  const tg = tgClient ?? getTelegramWebAppClient();

  if (typeof document !== 'undefined') {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', colors.headerColor);
    }
  }

  if (!tg) return;

  try {
    if (!tg.isVersionAtLeast || tg.isVersionAtLeast('6.1')) {
      tg.setHeaderColor?.(colors.headerColor);
      tg.setBackgroundColor?.(colors.backgroundColor);
    }
    if (!tg.isVersionAtLeast || tg.isVersionAtLeast('7.10')) {
      tg.setBottomBarColor?.(colors.bottomBarColor);
    }
  } catch {
    // Ignore on older desktop clients
  }
}

/**
 * Initializes all native Telegram Mini App capabilities on boot:
 * - Expands viewport to full height
 * - Disables accidental vertical swipe-to-close while tapping the rat (Bot API 7.7+)
 * - Enables closing confirmation dialog so rapid taps don't close the mini-app (Bot API 6.2+)
 */
export function initializeTelegramMiniAppFeatures(tgClient?: TelegramWebAppClient): void {
  const tg = tgClient ?? getTelegramWebAppClient();
  if (!tg) return;

  try {
    tg.ready?.();
    tg.expand?.();

    if (!tg.isVersionAtLeast || tg.isVersionAtLeast('7.7')) {
      tg.disableVerticalSwipes?.();
    }
    if (!tg.isVersionAtLeast || tg.isVersionAtLeast('6.2')) {
      tg.enableClosingConfirmation?.();
    }
  } catch {
    // Ignore unsupported methods on older Telegram clients
  }
}

/**
 * Triggers a light selection haptic tick when switching navigation tabs or filters (Bot API 6.1+).
 */
export function triggerTelegramSelectionHaptic(
  hapticsEnabled: boolean = true,
  tgClient?: TelegramWebAppClient
): void {
  if (!hapticsEnabled) return;
  const tg = tgClient ?? getTelegramWebAppClient();
  try {
    if (tg?.isVersionAtLeast?.('6.1') && tg.HapticFeedback?.selectionChanged) {
      tg.HapticFeedback.selectionChanged();
    } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(6);
    }
  } catch {
    // Ignore haptic errors
  }
}

/**
 * Backs up critical player progress (level, wallet, balance, PPH) into Telegram Native CloudStorage (Bot API 6.9+).
 */
export function syncSnapshotToTelegramCloudStorage(
  snapshot: {
    telegramId: number;
    characterLevel: number;
    balanceCheese: number;
    profitPerHour: number;
    walletAddress: string | null;
    updatedAt: number;
  },
  tgClient?: TelegramWebAppClient
): boolean {
  const tg = tgClient ?? getTelegramWebAppClient();
  if (!tg?.isVersionAtLeast?.('6.9') || !tg.CloudStorage?.setItem) {
    return false;
  }
  try {
    tg.CloudStorage.setItem('ratsrace_backup_v1', JSON.stringify(snapshot), () => {});
    return true;
  } catch {
    return false;
  }
}

/**
 * Shares the player's empire milestone directly to Telegram Stories (Bot API 7.8+)
 * or falls back to Telegram's native share URL.
 */
export function shareEmpireToTelegramStory(params: {
  telegramId: number;
  characterLevel: number;
  profitPerHour: number;
  botUsername?: string;
  lang?: string;
  tgClient?: TelegramWebAppClient;
}): 'story' | 'share_url' {
  const {
    telegramId,
    characterLevel,
    profitPerHour,
    botUsername = 'RatsRaceBot',
    lang = 'fa',
    tgClient,
  } = params;
  const tg = tgClient ?? getTelegramWebAppClient();
  const cleanBot = botUsername.replace(/^@/, '') || 'RatsRaceBot';
  const inviteUrl = telegramId
    ? `https://t.me/${cleanBot}?start=ref_${telegramId}`
    : `https://t.me/${cleanBot}`;
  const safeLvl = Math.max(1, Math.min(10, characterLevel || 1));
  const mediaUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? `${window.location.origin}/assets/mice/mouse_lvl${safeLvl}.png`
      : `/assets/mice/mouse_lvl${safeLvl}.png`;

  const caption =
    lang === 'fa'
      ? `🐭 امپراتوری من در RatsRace به لول ${characterLevel} رسید! سود ساعتی: +${Math.floor(profitPerHour).toLocaleString('en-US')} 🪙`
      : `🐭 My RatsRace Empire reached Level ${characterLevel}! PPH: +${Math.floor(profitPerHour).toLocaleString('en-US')} 🪙`;

  try {
    if (tg?.isVersionAtLeast?.('7.8') && typeof tg.shareToStory === 'function') {
      tg.shareToStory(mediaUrl, {
        text: caption,
        widget_link: {
          url: inviteUrl,
          name: 'RatsRace Empire',
        },
      });
      return 'story';
    }

    const tgShareLink = `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(caption)}`;
    if (tg?.openTelegramLink) {
      tg.openTelegramLink(tgShareLink);
    } else if (typeof window !== 'undefined') {
      window.open(tgShareLink, '_blank', 'noopener,noreferrer');
    }
  } catch {
    // Ignore share errors
  }
  return 'share_url';
}
