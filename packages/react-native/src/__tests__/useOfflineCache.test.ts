import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StorageLike } from '../optional-modules';
import { edge, token } from './fixtures';

/** In-memory AsyncStorage stand-in. */
const storage = vi.hoisted(() => {
  const items = new Map<string, string>();
  const store: StorageLike & { items: Map<string, string>; writes: number } = {
    items,
    writes: 0,
    async getItem(key) {
      return items.get(key) ?? null;
    },
    async setItem(key, value) {
      store.writes++;
      items.set(key, value);
    },
  };
  return store;
});

vi.mock('../optional-modules', () => ({
  loadStorage: () => storage,
  loadGLView: () => null,
  loadWebView: () => null,
  loadHaptics: () => null,
  loadBattery: () => null,
}));

import { useOfflineCache } from '../hooks/useOfflineCache';

const CACHE_KEY = '@swarming/offline-cache';

beforeEach(() => {
  storage.items.clear();
  storage.writes = 0;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useOfflineCache', () => {
  it('shows the cached graph when the app starts without live data', async () => {
    storage.items.set(
      CACHE_KEY,
      JSON.stringify({ topTokens: [token('A')], traderEdges: [edge('trader-1', 'token-A')], timestamp: 1 }),
    );

    const { result } = renderHook(() => useOfflineCache([], [], true));

    await waitFor(() => expect(result.current.cachedTokens.map((t) => t.symbol)).toEqual(['A']));
    expect(result.current.cachedEdges).toHaveLength(1);
  });

  it('batches writes while live data streams in', async () => {
    vi.useFakeTimers();
    const { rerender } = renderHook(({ n }) => useOfflineCache([token(`T${n}`)], [], true), {
      initialProps: { n: 0 },
    });
    for (let n = 1; n <= 20; n++) rerender({ n });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });

    expect(storage.writes).toBe(1);
    expect(JSON.parse(storage.items.get(CACHE_KEY)!).topTokens[0].symbol).toBe('T20');
  });
});
