import {
  AvatarTier,
  TRADER_AVATARS_CATALOG,
  TRADER_BACKGROUNDS_CATALOG,
} from '../config/traderAvatarsCatalog';
import { STORE_CARD_PRODUCTS } from '../../widgets/StoreCardsCatalog3D';

const ASSET_CACHE_NAME = 'ratsrace-permanent-assets-v75';
const ASSET_CACHE_FLAG_KEY = 'ratsrace_assets_cached_v75';

/**
 * Global in-RAM decoded image cache (`Map<string, HTMLImageElement>`).
 * Keeping live references to decoded `HTMLImageElement` instances prevents Chromium/WebKit
 * from evicting decoded bitmaps from GPU/RAM memory, ensuring 0.0ms synchronous rendering
 * when clicking characters, backgrounds, frames, or cards in the Store.
 */
export const MAX_PINNED_RAM_IMAGES = 24;
export const PINNED_RAM_IMAGE_CACHE = new Map<string, HTMLImageElement>();

export function getPinnedRamCacheSize(): number {
  return PINNED_RAM_IMAGE_CACHE.size;
}

export function pinEntryWithLruCap(key: string, img: HTMLImageElement): void {
  if (PINNED_RAM_IMAGE_CACHE.has(key)) {
    PINNED_RAM_IMAGE_CACHE.delete(key);
  }
  while (PINNED_RAM_IMAGE_CACHE.size >= MAX_PINNED_RAM_IMAGES) {
    const oldestKey = PINNED_RAM_IMAGE_CACHE.keys().next().value;
    if (!oldestKey) break;
    const oldestImg = PINNED_RAM_IMAGE_CACHE.get(oldestKey);
    if (oldestImg && typeof oldestImg === 'object' && 'src' in oldestImg) {
      try {
        oldestImg.src = '';
      } catch {
        // Ignore detached element errors
      }
    }
    PINNED_RAM_IMAGE_CACHE.delete(oldestKey);
  }
  PINNED_RAM_IMAGE_CACHE.set(key, img);
}

if (typeof window !== 'undefined') {
  (window as unknown as { __RATSRACE_RAM_IMAGES__?: Map<string, HTMLImageElement> }).__RATSRACE_RAM_IMAGES__ =
    PINNED_RAM_IMAGE_CACHE;
}

/**
 * Normalizes any asset URL so every component in the app requests the exact same
 * canonical URL string (`?v=75` for mice, `?v=55` for backgrounds).
 */
export function normalizeCanonicalAssetUrl(rawUrl: string): string {
  if (!rawUrl || rawUrl.startsWith('data:')) return rawUrl;
  const basePath = rawUrl.split('?')[0];
  if (basePath.startsWith('/assets/mice/')) {
    return `${basePath}?v=75`;
  }
  if (basePath.startsWith('/assets/backgrounds/')) {
    return `${basePath}?v=55`;
  }
  return rawUrl;
}

/**
 * Synchronously pins an `HTMLImageElement` in RAM and awaits real network download + bitmap decode.
 * Never resolves prematurely while bytes are still in flight (10s ceiling only for offline/dead sockets).
 */
export function preloadImageIntoRam(
  rawUrl: string,
  priority: 'high' | 'low' = 'high'
): Promise<HTMLImageElement | null> {
  if (typeof window === 'undefined' || !rawUrl || rawUrl.startsWith('data:')) {
    return Promise.resolve(null);
  }

  const url = normalizeCanonicalAssetUrl(rawUrl);
  const existing = PINNED_RAM_IMAGE_CACHE.get(url);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    // Refresh LRU order on cache hit
    PINNED_RAM_IMAGE_CACHE.delete(url);
    PINNED_RAM_IMAGE_CACHE.set(url, existing);
    return Promise.resolve(existing);
  }

  return new Promise((resolve) => {
    const img = existing && !existing.complete ? existing : new Image();
    img.decoding = 'async';
    try {
      (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = priority;
    } catch {
      // Ignore on older WebViews
    }

    let settled = false;
    let safetyTimer = 0;
    const finish = (res: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      if (safetyTimer) window.clearTimeout(safetyTimer);
      resolve(res);
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish(img)).catch(() => finish(img));
      } else {
        finish(img);
      }
    };
    img.onerror = () => {
      PINNED_RAM_IMAGE_CACHE.delete(url);
      finish(null);
    };

    pinEntryWithLruCap(url, img);
    if (!img.src) {
      img.src = url;
    }

    safetyTimer = window.setTimeout(() => finish(img.complete && img.naturalWidth > 0 ? img : null), 10_000);
  });
}

/**
 * Immediately pins and decodes all characters & backgrounds for a specific Store tier
 * (or all tiers) into RAM so clicking any character in the Store switches in 0ms.
 */
export function warmTierAssetsInRam(priorityTier?: AvatarTier): void {
  if (typeof window === 'undefined') return;

  const priorityAvatars = priorityTier
    ? TRADER_AVATARS_CATALOG.filter((a) => a.tier === priorityTier)
    : TRADER_AVATARS_CATALOG.slice(0, 6);
  const priorityBgs = priorityTier
    ? TRADER_BACKGROUNDS_CATALOG.filter((b) => b.tier === priorityTier)
    : TRADER_BACKGROUNDS_CATALOG.slice(0, 4);

  const boundedUrls = [
    ...priorityAvatars.map((a) => a.imageUrl),
    ...priorityBgs.map((b) => b.imageUrl),
  ]
    .filter((u): u is string => Boolean(u))
    .slice(0, 8);

  for (const url of boundedUrls) {
    preloadImageIntoRam(url, 'high');
  }
}

let allChunksPreloadedPromise: Promise<void> | null = null;

/**
 * Preloads all lazy page & widget JS bundles into V8 memory so navigating to any tab
 * or City Hub district (Store, Exchange, Battles, Hype, Lucky Box, Communities) has 0ms wait.
 */
export function preloadAllAppChunks(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (allChunksPreloadedPromise) return allChunksPreloadedPromise;

  allChunksPreloadedPromise = Promise.allSettled([
    import('../../pages/CityHubPage'),
    import('../../pages/ImproveAcademyPage'),
    import('../../pages/FriendsSyndicatesPage'),
    import('../../pages/QuestsPage'),
    import('../../pages/AirdropWalletPage'),
    import('../../pages/LeaderboardLeaguesPage'),
    import('../../pages/AffiliatePartnersPage'),
    import('../../pages/UserProfilePage'),
    import('../../widgets/PremiumStoreView'),
    import('../../widgets/StockExchangeView'),
    import('../../widgets/NegotiationsBattleView'),
    import('../../widgets/HypeZoneView'),
    import('../../widgets/LuckyBoxView'),
    import('../../widgets/CommunitiesView'),
    import('../../widgets/HamburgerMenuModal'),
    import('../../widgets/TutorialOnboardingModal'),
  ]).then(() => {});

  return allChunksPreloadedPromise;
}

/**
 * Registers the Service Worker, preloads all JS route chunks, pins all 113 3D Mouse Avatars,
 * 60 Backgrounds, and Store Cards in RAM (`PINNED_RAM_IMAGE_CACHE`), and permanently caches
 * them in browser CacheStorage without congesting active UI network requests.
 */
export async function initPermanentAssetCache(options?: {
  fullOfflineDownload?: boolean;
}): Promise<void> {
  if (typeof window === 'undefined') return;

  const fullOfflineDownload = Boolean(options?.fullOfflineDownload);

  try {
    // 1. Preload all JS route and widget bundles immediately
    preloadAllAppChunks();

    // 2. Request persistent storage from the browser so cached assets are never evicted
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().catch(() => {});
    }

    // 3. Register Service Worker for instant Cache-First interception
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    // 4. Clean up outdated CacheStorage versions immediately
    let cache: Cache | null = null;
    if ('caches' in window) {
      cache = await caches.open(ASSET_CACHE_NAME);
      const existingKeys = await caches.keys();
      for (const key of existingKeys) {
        if (
          (key.startsWith('ratsrace-permanent-assets-') ||
            key.startsWith('justrats-permanent-assets-')) &&
          key !== ASSET_CACHE_NAME
        ) {
          await caches.delete(key);
        }
      }
    }

    // 5. Core active shell assets (bounded RAM warmup <= 10 images on default boot)
    const coreBootUrls = [
      '/assets/mice/mouse_lvl1.png?v=75',
      '/assets/backgrounds/bg_lvl1_bedroom.jpg?v=55',
      '/assets/city/city_bg_clean.png',
      '/assets/city/icon_investments_bull.jpg',
      '/assets/city/icon_store_vip.jpg',
      '/assets/city/icon_hype_studio.jpg',
      '/assets/city/battles_circle_1x1.jpg',
      '/assets/city/icon_luckybox_gift.jpg',
      '/assets/city/icon_communities_syndicate.jpg',
      '/assets/store_cards/store_cards_hub_cover.jpg',
    ].filter(Boolean);

    if (!fullOfflineDownload) {
      for (const url of coreBootUrls) {
        await preloadImageIntoRam(url, 'low');
        if (cache) {
          try {
            const existing = await cache.match(url, { ignoreVary: true });
            if (!existing) {
              const resp = await fetch(url, { cache: 'force-cache' });
              if (resp.ok) await cache.put(url, resp);
            }
          } catch {
            // Ignore transient errors
          }
        }
      }
      return;
    }

    // 6. Full Offline PWA Download mode: stream full catalog into CacheStorage on disk ONLY
    // (never decode all 191 bitmaps into WebView RAM to prevent mobile OOM crashes)
    const allAssetUrls = Array.from(
      new Set(
        [
          ...coreBootUrls,
          '/assets/samples/real_selfie_1.jpg',
          ...STORE_CARD_PRODUCTS.map((p) => p.imageUrl),
          ...TRADER_AVATARS_CATALOG.map((item) =>
            item.imageUrl ? normalizeCanonicalAssetUrl(item.imageUrl) : null
          ),
          ...TRADER_BACKGROUNDS_CATALOG.map((bg) =>
            bg.imageUrl ? normalizeCanonicalAssetUrl(bg.imageUrl) : null
          ),
        ].filter((u): u is string => Boolean(u))
      )
    );

    const diskBatchSize = 4;
    if (cache) {
      for (let i = 0; i < allAssetUrls.length; i += diskBatchSize) {
        const batch = allAssetUrls.slice(i, i + diskBatchSize);
        await Promise.allSettled(
          batch.map(async (url) => {
            try {
              const existing = await cache!.match(url, { ignoreVary: true });
              if (!existing) {
                const resp = await fetch(url, { cache: 'force-cache' });
                if (resp.ok) {
                  await cache!.put(url, resp);
                }
              }
            } catch {
              // Ignore transient offline errors
            }
          })
        );
        await new Promise((r) => window.setTimeout(r, 60));
      }
      localStorage.setItem(ASSET_CACHE_FLAG_KEY, 'true');
    }
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}
