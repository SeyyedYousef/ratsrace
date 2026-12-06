import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FullTextSearchIndex,
  fetchJsonWithDedupAndTimeout,
  getPerformanceVitalsSnapshot,
  paginateAndProjectRecords,
  paginateWithCursor,
  processInTimeSlicedChunks,
} from './performanceMonitor.ts';

test('fetchJsonWithDedupAndTimeout deduplicates concurrent identical GET requests', async () => {
  let networkCallCount = 0;
  const mockFetcher = (async () => {
    networkCallCount += 1;
    await new Promise((r) => setTimeout(r, 40));
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => ({ status: 'ok', count: networkCallCount }),
    } as Response;
  }) as unknown as typeof fetch;

  const beforeVitals = getPerformanceVitalsSnapshot();

  const [res1, res2, res3] = await Promise.all([
    fetchJsonWithDedupAndTimeout<{ status: string; count: number }>('http://localhost:3000/api/test-dedup', {
      fetcher: mockFetcher,
    }),
    fetchJsonWithDedupAndTimeout<{ status: string; count: number }>('http://localhost:3000/api/test-dedup', {
      fetcher: mockFetcher,
    }),
    fetchJsonWithDedupAndTimeout<{ status: string; count: number }>('http://localhost:3000/api/test-dedup', {
      fetcher: mockFetcher,
    }),
  ]);

  assert.equal(networkCallCount, 1, 'Expected only 1 underlying network fetch for 3 concurrent identical GET calls');
  assert.deepEqual(res1, { status: 'ok', count: 1 });
  assert.deepEqual(res2, { status: 'ok', count: 1 });
  assert.deepEqual(res3, { status: 'ok', count: 1 });

  const afterVitals = getPerformanceVitalsSnapshot();
  assert.equal(afterVitals.duplicateRequestsPrevented - beforeVitals.duplicateRequestsPrevented, 2);
});

test('fetchJsonWithDedupAndTimeout handles ETag If-None-Match 304 Not Modified responses', async () => {
  let callIndex = 0;
  let observedIfNoneMatch: string | null = null;

  const etagFetcher = (async (_url: string, init?: RequestInit) => {
    callIndex += 1;
    const reqHeaders = new Headers(init?.headers || {});
    observedIfNoneMatch = reqHeaders.get('If-None-Match');

    if (callIndex === 1) {
      return {
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: new Headers({ etag: 'W/"abc-123"' }),
        json: async () => ({ version: 1, cachedPayload: 'RatsRace' }),
      } as unknown as Response;
    }

    return {
      ok: false,
      status: 304,
      statusText: 'Not Modified',
      headers: new Headers({ etag: 'W/"abc-123"' }),
      json: async () => {
        throw new Error('304 response has no JSON body');
      },
    } as unknown as Response;
  }) as unknown as typeof fetch;

  const first = await fetchJsonWithDedupAndTimeout<{ version: number; cachedPayload: string }>(
    'http://localhost:3000/api/test-etag',
    { fetcher: etagFetcher }
  );
  assert.deepEqual(first, { version: 1, cachedPayload: 'RatsRace' });

  const second = await fetchJsonWithDedupAndTimeout<{ version: number; cachedPayload: string }>(
    'http://localhost:3000/api/test-etag',
    { fetcher: etagFetcher }
  );
  assert.equal(observedIfNoneMatch, 'W/"abc-123"');
  assert.deepEqual(second, { version: 1, cachedPayload: 'RatsRace' });
});

test('fetchJsonWithDedupAndTimeout aborts requests exceeding timeoutMs', async () => {
  const slowFetcher = ((_url: string, init?: RequestInit) => {
    return new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        reject(new Error('Aborted due to timeout'));
      });
    });
  }) as unknown as typeof fetch;

  await assert.rejects(
    () =>
      fetchJsonWithDedupAndTimeout('http://localhost:3000/api/slow-endpoint', {
        fetcher: slowFetcher,
        timeoutMs: 35,
      }),
    /Aborted due to timeout/
  );
});

test('paginateAndProjectRecords and paginateWithCursor slice pages accurately', () => {
  const dataset = Array.from({ length: 25 }, (_, idx) => ({
    id: `p_${idx + 1}`,
    name: `Player ${idx + 1}`,
    level: (idx % 5) + 1,
    secretHash: `hash_${idx}`,
  }));

  const page2 = paginateAndProjectRecords(dataset, {
    page: 2,
    limit: 10,
    fields: ['id', 'name'],
  });

  assert.equal(page2.total, 25);
  assert.equal(page2.page, 2);
  assert.equal(page2.limit, 10);
  assert.equal(page2.totalPages, 3);
  assert.equal(page2.hasNextPage, true);
  assert.equal(page2.nextCursor, 'p_20');
  assert.equal(page2.items.length, 10);
  assert.deepEqual(page2.items[0], { id: 'p_11', name: 'Player 11' });
  assert.equal('secretHash' in page2.items[0], false);

  const cursorPage = paginateWithCursor(dataset, {
    cursor: 'p_20',
    limit: 10,
    fields: ['id', 'name'],
  });
  assert.equal(cursorPage.items.length, 5);
  assert.deepEqual(cursorPage.items[0], { id: 'p_21', name: 'Player 21' });
  assert.equal(cursorPage.hasMore, false);
  assert.equal(cursorPage.nextCursor, null);
});

test('FullTextSearchIndex performs fast O(1) prefix and multi-token search instead of linear LIKE', () => {
  const items = [
    { id: '1', name: 'نهنگ‌های وال‌استریت', handle: '@WallStreetWhales' },
    { id: '2', name: 'سندیکای تریدرهای طلایی', handle: '@GoldenTraders' },
    { id: '3', name: 'امپراتوری موش‌های کریپتو', handle: '@RatsRaceOfficial' },
  ];

  const fts = new FullTextSearchIndex(items, (i) => [i.name, i.handle]);
  const res1 = fts.search('wallstreet');
  assert.equal(res1.length, 1);
  assert.equal(res1[0].id, '1');

  const res2 = fts.search('تریدرهای طلایی');
  assert.equal(res2.length, 1);
  assert.equal(res2[0].id, '2');

  const res3 = fts.search('nonexistent_channel');
  assert.equal(res3.length, 0);
});

test('processInTimeSlicedChunks breaks large array workloads without dropping items', async () => {
  const numbers = Array.from({ length: 120 }, (_, i) => i + 1);
  const doubled = await processInTimeSlicedChunks(numbers, (n) => n * 2, 1);
  assert.equal(doubled.length, 120);
  assert.equal(doubled[0], 2);
  assert.equal(doubled[119], 240);
});
