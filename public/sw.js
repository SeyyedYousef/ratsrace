const SHELL_CACHE_NAME = 'ratsrace-pwa-shell-v76';
const ASSET_CACHE_NAME = 'ratsrace-permanent-assets-v75';
const API_CACHE_NAME = 'ratsrace-offline-api-v76';

const CORE_PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/assets/mice/mouse_lvl1.png?v=75',
  '/assets/backgrounds/bg_lvl1_bedroom.jpg?v=55',
  '/assets/city/city_bg_clean.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          CORE_PRECACHE_URLS.map((url) =>
            fetch(url, { cache: 'reload' }).then((res) => {
              if (res && res.ok) return cache.put(url, res);
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const allowedCaches = new Set([SHELL_CACHE_NAME, ASSET_CACHE_NAME, API_CACHE_NAME]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !allowedCaches.has(key))
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept Vite internal dev client, node_modules, or direct GitHub/Archive export routes
  if (
    url.pathname.startsWith('/@vite/') ||
    url.pathname.startsWith('/@react-refresh') ||
    url.pathname.startsWith('/@fs/') ||
    url.pathname.startsWith('/api/github/')
  ) {
    return;
  }

  // 1. Google Fonts — Cache-First for offline typography
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.open(SHELL_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res && (res.status === 200 || res.type === 'opaque')) {
            cache.put(req, res.clone());
          }
          return res;
        } catch {
          return cached || new Response('', { status: 200 });
        }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // 2. HTML Document Navigation — Network-First with Offline App Shell Fallback
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(SHELL_CACHE_NAME);
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.status === 200) {
            cache.put('/', fresh.clone());
            cache.put('/index.html', fresh.clone());
            return fresh;
          }
        } catch {
          // Offline / Airplane mode fallback
        }
        return (
          (await cache.match(req)) ||
          (await cache.match('/index.html')) ||
          (await cache.match('/')) ||
          new Response('Offline Mode', { status: 200, headers: { 'Content-Type': 'text/html' } })
        );
      })()
    );
    return;
  }

  // 3. API GET Endpoints — Strictly allowlisted public endpoints only (never cache auth/user data)
  if (url.pathname.startsWith('/api/')) {
    const PUBLIC_OFFLINE_API_PATHS = ['/api/app-config', '/api/users/leaderboard', '/api/communities'];
    const isPublicOfflineCacheable = PUBLIC_OFFLINE_API_PATHS.includes(url.pathname);
    if (!isPublicOfflineCacheable) {
      return;
    }
    event.respondWith(
      caches.open(API_CACHE_NAME).then(async (cache) => {
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.status === 200) {
            cache.put(req, fresh.clone());
            return fresh;
          }
        } catch {
          // Offline mode: exact query-string match only (no ignoreSearch)
        }
        const cached = await cache.match(req, { ignoreSearch: false });
        if (cached) return cached;
        return new Response(
          JSON.stringify({
            ok: false,
            offline: true,
          }),
          {
            status: 503,
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
          }
        );
      })
    );
    return;
  }

  // 4. Permanent Visual Assets (3D Mice, Backgrounds, City, Store Cards, PWA Icons) — Cache-First
  const isPermanentAsset =
    url.pathname.startsWith('/assets/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.jpg') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.webp');

  if (isPermanentAsset) {
    event.respondWith(
      caches.open(ASSET_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req, { ignoreVary: true });
        if (cached) return cached;
        try {
          const response = await fetch(req);
          if (response && response.status === 200) {
            cache.put(req, response.clone());
          }
          return response;
        } catch {
          const fallbackCached = await cache.match(req, { ignoreVary: true, ignoreSearch: true });
          if (fallbackCached) return fallbackCached;
          const shellCache = await caches.open(SHELL_CACHE_NAME);
          return (
            (await shellCache.match(req, { ignoreSearch: true })) ||
            (await cache.match('/assets/mice/mouse_lvl1.png?v=75', { ignoreSearch: true }))
          );
        }
      })
    );
    return;
  }

  // 5. JS / CSS / TS / TSX App Modules — Network-First with Cache Fallback for Airplane Mode
  event.respondWith(
    caches.open(SHELL_CACHE_NAME).then(async (cache) => {
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.status === 200) {
          cache.put(req, fresh.clone());
          return fresh;
        }
      } catch {
        // Offline / Airplane mode fallback to cached module
      }
      const cached =
        (await cache.match(req)) ||
        (await cache.match(req, { ignoreSearch: true }));
      if (cached) {
        return cached;
      }
      return fetch(req);
    })
  );
});
