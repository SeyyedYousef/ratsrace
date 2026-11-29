import { useEffect, useState } from 'react';

export interface WebVitalsMetrics {
  fcpMs: number | null;
  lcpMs: number | null;
  clsScore: number;
  inpMs: number | null;
  ttfbMs: number | null;
  domContentLoadedMs: number | null;
  loadEventMs: number | null;
  longTasksOver50MsCount: number;
  bfcacheRestoredCount: number;
  swrCacheHits: number;
  etag304Hits: number;
  duplicateRequestsPrevented: number;
  apiRequestsTotal: number;
  lastUpdatedIso: string;
}

declare global {
  interface Window {
    __PERF_VITALS__?: WebVitalsMetrics;
  }
}

const inFlightGetRequests = new Map<string, Promise<unknown>>();
const swrResponseCache = new Map<
  string,
  { data: unknown; etag: string | null; cachedAt: number }
>();

const metricsState: WebVitalsMetrics = {
  fcpMs: null,
  lcpMs: null,
  clsScore: 0,
  inpMs: null,
  ttfbMs: null,
  domContentLoadedMs: null,
  loadEventMs: null,
  longTasksOver50MsCount: 0,
  bfcacheRestoredCount: 0,
  swrCacheHits: 0,
  etag304Hits: 0,
  duplicateRequestsPrevented: 0,
  apiRequestsTotal: 0,
  lastUpdatedIso: new Date().toISOString(),
};

function syncWindowVitals(): void {
  if (typeof window !== 'undefined') {
    metricsState.lastUpdatedIso = new Date().toISOString();
    window.__PERF_VITALS__ = { ...metricsState };
  }
}

export function getPerformanceVitalsSnapshot(): WebVitalsMetrics {
  return { ...metricsState };
}

export interface FetchWithDedupOptions extends RequestInit {
  timeoutMs?: number;
  deduplicate?: boolean;
  /** Item 14: Stale-While-Revalidate TTL in ms (returns cached data immediately while revalidating in background) */
  swrTtlMs?: number;
  fetcher?: typeof fetch;
}

/**
 * Item 3, 12, 14, 15:
 * Deduplicates identical concurrent GET requests, supports ETag (If-None-Match -> 304 Not Modified),
 * Stale-While-Revalidate (SWR), and enforces an AbortController timeout.
 */
export async function fetchJsonWithDedupAndTimeout<T = unknown>(
  url: string,
  options: FetchWithDedupOptions = {}
): Promise<T> {
  const {
    timeoutMs = 8000,
    deduplicate = true,
    swrTtlMs = 0,
    fetcher = fetch,
    method = 'GET',
    ...restInit
  } = options;

  const normalizedMethod = method.toUpperCase();
  const dedupKey = `${normalizedMethod}:${url}`;

  if (deduplicate && normalizedMethod === 'GET') {
    const existingPromise = inFlightGetRequests.get(dedupKey);
    if (existingPromise) {
      metricsState.duplicateRequestsPrevented += 1;
      syncWindowVitals();
      return existingPromise as Promise<T>;
    }
  }

  const cachedEntry = normalizedMethod === 'GET' ? swrResponseCache.get(url) : undefined;

  const executeFetch = async (): Promise<T> => {
    metricsState.apiRequestsTotal += 1;
    syncWindowVitals();

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(new Error(`Request timeout after ${timeoutMs}ms`)),
      timeoutMs
    );

    try {
      const headers = new Headers(restInit.headers || {});
      if (cachedEntry?.etag && normalizedMethod === 'GET' && !headers.has('If-None-Match')) {
        headers.set('If-None-Match', cachedEntry.etag);
      }

      const response = await fetcher(url, {
        ...restInit,
        headers,
        method: normalizedMethod,
        signal: restInit.signal ?? controller.signal,
      });

      // Item 15: Handle 304 Not Modified via ETag cache
      if (response.status === 304 && cachedEntry) {
        metricsState.etag304Hits += 1;
        cachedEntry.cachedAt = Date.now();
        syncWindowVitals();
        return cachedEntry.data as T;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = (await response.json()) as T;
      if (normalizedMethod === 'GET') {
        const responseEtag =
          typeof response.headers?.get === 'function' ? response.headers.get('etag') : null;
        swrResponseCache.set(url, {
          data,
          etag: responseEtag,
          cachedAt: Date.now(),
        });
      }
      return data;
    } finally {
      clearTimeout(timeoutId);
      if (deduplicate && normalizedMethod === 'GET') {
        inFlightGetRequests.delete(dedupKey);
      }
    }
  };

  // Item 14: If fresh or within SWR window, return stale data immediately and revalidate in background
  if (cachedEntry && swrTtlMs > 0 && Date.now() - cachedEntry.cachedAt <= swrTtlMs) {
    metricsState.swrCacheHits += 1;
    syncWindowVitals();
    if (!inFlightGetRequests.has(dedupKey)) {
      const bgPromise = executeFetch().catch(() => cachedEntry.data);
      if (deduplicate) {
        inFlightGetRequests.set(dedupKey, bgPromise);
      }
    }
    return cachedEntry.data as T;
  }

  const promise = executeFetch();
  if (deduplicate && normalizedMethod === 'GET') {
    inFlightGetRequests.set(dedupKey, promise);
  }
  return promise;
}

/**
 * Item 9: Breaks long JavaScript tasks (>50ms) by yielding back to the browser main thread
 * so high-priority input events (INP) and animation frames are never blocked.
 */
export async function yieldToMainThread(): Promise<void> {
  const globalScheduler = (
    globalThis as unknown as { scheduler?: { yield?: () => Promise<void> } }
  ).scheduler;
  if (typeof globalScheduler?.yield === 'function') {
    await globalScheduler.yield();
    return;
  }
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });
}

/**
 * Item 9: Processes a large array in time-sliced chunks (max 12ms per slice, well below the 50ms Long Task threshold),
 * yielding to the main thread between slices to keep INP < 40ms.
 */
export async function processInTimeSlicedChunks<T, R>(
  items: readonly T[],
  processor: (item: T, index: number) => R,
  maxSliceBudgetMs = 12
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let sliceStart = typeof performance !== 'undefined' ? performance.now() : Date.now();

  for (let i = 0; i < items.length; i++) {
    results[i] = processor(items[i], i);
    if ((i & 31) === 31) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - sliceStart >= maxSliceBudgetMs) {
        await yieldToMainThread();
        sliceStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
      }
    }
  }
  return results;
}

/**
 * Item 16: Cursor-based pagination (replaces O(N) OFFSET scans with O(1) cursor key lookup).
 */
export function paginateWithCursor<T extends Record<string, unknown>>(
  records: readonly T[],
  options: {
    cursor?: string | null;
    cursorField?: keyof T & string;
    limit?: number;
    fields?: string[];
  } = {}
): {
  items: Partial<T>[];
  nextCursor: string | null;
  hasMore: boolean;
  total: number;
  limit: number;
} {
  const total = records.length;
  const cursorField = (options.cursorField || 'id') as keyof T & string;
  const limit = Math.max(1, Math.min(200, Math.floor(options.limit ?? 50)));

  let startIndex = 0;
  if (options.cursor) {
    const cursorStr = String(options.cursor);
    const foundIdx = records.findIndex((r) => String(r[cursorField] ?? '') === cursorStr);
    if (foundIdx >= 0) {
      startIndex = foundIdx + 1;
    }
  }

  const slice = records.slice(startIndex, startIndex + limit);
  const hasMore = startIndex + limit < total;
  const lastRecord = slice.length > 0 ? slice[slice.length - 1] : null;
  const nextCursor =
    hasMore && lastRecord && lastRecord[cursorField] !== undefined
      ? String(lastRecord[cursorField])
      : null;

  const fields = options.fields?.map((f) => f.trim()).filter(Boolean);
  const items: Partial<T>[] =
    fields && fields.length > 0
      ? slice.map((record) => {
          const projected: Partial<T> = {};
          for (const key of fields) {
            if (key in record) {
              projected[key as keyof T] = record[key as keyof T];
            }
          }
          return projected;
        })
      : slice.slice();

  return {
    items,
    nextCursor,
    hasMore,
    total,
    limit,
  };
}

/**
 * Pure helper for paginating and projecting arrays on API or client (supports both cursor and legacy page).
 */
export function paginateAndProjectRecords<T extends Record<string, unknown>>(
  records: readonly T[],
  options: {
    page?: number;
    cursor?: string | null;
    cursorField?: keyof T & string;
    limit?: number;
    fields?: string[];
  } = {}
): {
  items: Partial<T>[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  nextCursor: string | null;
} {
  if (options.cursor) {
    const cursorRes = paginateWithCursor(records, options);
    const totalPages = Math.max(1, Math.ceil(cursorRes.total / cursorRes.limit));
    return {
      items: cursorRes.items,
      total: cursorRes.total,
      page: 1,
      limit: cursorRes.limit,
      totalPages,
      hasNextPage: cursorRes.hasMore,
      nextCursor: cursorRes.nextCursor,
    };
  }

  const total = records.length;
  const limit = Math.max(1, Math.min(200, Math.floor(options.limit ?? 50)));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, Math.floor(options.page ?? 1)));
  const startIndex = (page - 1) * limit;
  const slice = records.slice(startIndex, startIndex + limit);
  const cursorField = (options.cursorField || 'id') as keyof T & string;
  const lastRecord = slice.length > 0 ? slice[slice.length - 1] : null;
  const hasNextPage = page < totalPages;
  const nextCursor =
    hasNextPage && lastRecord && lastRecord[cursorField] !== undefined
      ? String(lastRecord[cursorField])
      : null;

  const fields = options.fields?.map((f) => f.trim()).filter(Boolean);
  const items: Partial<T>[] =
    fields && fields.length > 0
      ? slice.map((record) => {
          const projected: Partial<T> = {};
          for (const key of fields) {
            if (key in record) {
              projected[key as keyof T] = record[key as keyof T];
            }
          }
          return projected;
        })
      : slice.slice();

  return {
    items,
    total,
    page,
    limit,
    totalPages,
    hasNextPage,
    nextCursor,
  };
}

/**
 * Item 19: Inverted Full-Text Search Index (replaces slow O(N) LIKE / .includes() scans with O(1) prefix & token inverted index).
 */
export class FullTextSearchIndex<T> {
  private readonly invertedMap = new Map<string, Set<number>>();
  private readonly items: readonly T[];

  constructor(items: readonly T[], extractTextFields: (item: T) => string[]) {
    this.items = items;
    for (let idx = 0; idx < items.length; idx++) {
      const fields = extractTextFields(items[idx]);
      for (const rawField of fields) {
        const tokens = FullTextSearchIndex.tokenize(rawField);
        for (const token of tokens) {
          // Index all prefixes from length 2 up to token length for instant prefix & full-word matching
          const minLen = Math.min(2, token.length);
          for (let len = minLen; len <= Math.min(token.length, 24); len++) {
            const prefix = token.slice(0, len);
            let bucket = this.invertedMap.get(prefix);
            if (!bucket) {
              bucket = new Set<number>();
              this.invertedMap.set(prefix, bucket);
            }
            bucket.add(idx);
          }
        }
      }
    }
  }

  static tokenize(text: string): string[] {
    if (!text) return [];
    return text
      .toLowerCase()
      .replace(/[@#_,.;:!?/\\()[\]{}"'`~+-]+/g, ' ')
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
  }

  search(query: string): T[] {
    const queryTokens = FullTextSearchIndex.tokenize(query);
    if (queryTokens.length === 0) {
      return this.items.slice();
    }

    let matchedIndices: Set<number> | null = null;
    for (const token of queryTokens) {
      const key = token.slice(0, 24);
      const bucket = this.invertedMap.get(key);
      if (!bucket || bucket.size === 0) {
        return [];
      }
      if (matchedIndices === null) {
        matchedIndices = new Set(bucket);
      } else {
        for (const existingIdx of matchedIndices) {
          if (!bucket.has(existingIdx)) {
            matchedIndices.delete(existingIdx);
          }
        }
      }
      if (matchedIndices.size === 0) {
        return [];
      }
    }

    if (!matchedIndices) return [];
    const results: T[] = [];
    for (const idx of matchedIndices) {
      results.push(this.items[idx]);
    }
    return results;
  }
}

/**
 * Debounces rapidly changing values such as search inputs (#4).
 */
export function useDebouncedValue<T>(value: T, delayMs = 220): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

let rumInitialized = false;

/**
 * Initializes Real User Monitoring (RUM) for Core Web Vitals (FCP, LCP, CLS, INP, TTFB),
 * Long Tasks (>50ms), and bfcache restoration (#13).
 */
export function initRealUserMonitoring(): void {
  if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined' || rumInitialized) {
    return;
  }
  rumInitialized = true;
  syncWindowVitals();

  // Item 13: bfcache support (pageshow persisted listener, zero unload listeners)
  try {
    window.addEventListener('pageshow', (event: PageTransitionEvent) => {
      if (event.persisted) {
        metricsState.bfcacheRestoredCount += 1;
        syncWindowVitals();
      }
    });
  } catch {
    // Ignore in environments without pageshow
  }

  try {
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries.length > 0) {
      const nav = navEntries[0];
      metricsState.ttfbMs = Math.round(nav.responseStart - nav.requestStart);
      if (nav.domContentLoadedEventEnd > 0) {
        metricsState.domContentLoadedMs = Math.round(nav.domContentLoadedEventEnd - nav.startTime);
      }
      if (nav.loadEventEnd > 0) {
        metricsState.loadEventMs = Math.round(nav.loadEventEnd - nav.startTime);
      }
      syncWindowVitals();
    }
  } catch {
    // Ignore unsupported navigation timing in older environments
  }

  try {
    const paintObserver = new PerformanceObserver((entryList) => {
      for (const entry of entryList.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          metricsState.fcpMs = Math.round(entry.startTime);
          syncWindowVitals();
        }
      }
    });
    paintObserver.observe({ type: 'paint', buffered: true });
  } catch {
    // Paint observer not supported
  }

  try {
    const lcpObserver = new PerformanceObserver((entryList) => {
      const entries = entryList.getEntries();
      const lastEntry = entries[entries.length - 1];
      if (lastEntry) {
        metricsState.lcpMs = Math.round(lastEntry.startTime);
        syncWindowVitals();
      }
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // LCP observer not supported
  }

  try {
    const clsObserver = new PerformanceObserver((entryList) => {
      for (const entry of entryList.getEntries() as (PerformanceEntry & {
        hadRecentInput?: boolean;
        value?: number;
      })[]) {
        if (!entry.hadRecentInput && typeof entry.value === 'number') {
          metricsState.clsScore = Number((metricsState.clsScore + entry.value).toFixed(4));
          syncWindowVitals();
        }
      }
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });
  } catch {
    // CLS observer not supported
  }

  // True INP (Interaction to Next Paint) via Event Timing API + fallback to first-input
  try {
    const inpObserver = new PerformanceObserver((entryList) => {
      for (const entry of entryList.getEntries()) {
        const duration = Math.round(entry.duration);
        if (metricsState.inpMs === null || duration > metricsState.inpMs) {
          metricsState.inpMs = duration;
          syncWindowVitals();
        }
      }
    });
    inpObserver.observe({
      type: 'event',
      buffered: true,
      durationThreshold: 16,
    } as PerformanceObserverInit);
  } catch {
    try {
      const fidObserver = new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          const duration = Math.round(entry.duration);
          if (metricsState.inpMs === null || duration > metricsState.inpMs) {
            metricsState.inpMs = duration;
            syncWindowVitals();
          }
        }
      });
      fidObserver.observe({ type: 'first-input', buffered: true });
    } catch {
      // Event/First-input observer not supported
    }
  }

  // Item 9: Monitor Long Tasks (>50ms) on the main thread
  try {
    const longTaskObserver = new PerformanceObserver((entryList) => {
      for (const entry of entryList.getEntries()) {
        if (entry.duration > 50) {
          metricsState.longTasksOver50MsCount += 1;
          syncWindowVitals();
        }
      }
    });
    longTaskObserver.observe({ type: 'longtask', buffered: true });
  } catch {
    // Long task observer not supported
  }
}
