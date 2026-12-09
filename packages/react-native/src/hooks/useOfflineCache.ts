// ============================================================================
// Offline cache hook
//
// Caches the latest topTokens and traderEdges to AsyncStorage so the
// visualization can display the last known state when offline.
// ============================================================================

import { useEffect, useRef, useState } from 'react';
import type { TopToken, TraderEdge } from '@web3viz/core';
import { loadStorage } from '../optional-modules';

const CACHE_KEY = '@swarming/offline-cache';

interface CachedData {
  topTokens: TopToken[];
  traderEdges: TraderEdge[];
  timestamp: number;
}

/** Live data can arrive several times a second; write the cache at most this often. */
const PERSIST_INTERVAL_MS = 2000;

function writeCache(data: CachedData | null): void {
  const storage = loadStorage();
  if (!storage || !data) return;
  storage.setItem(CACHE_KEY, JSON.stringify(data)).catch(() => {});
}

export function useOfflineCache(
  topTokens: TopToken[],
  traderEdges: TraderEdge[],
  enabled: boolean,
): { cachedTokens: TopToken[]; cachedEdges: TraderEdge[] } {
  // State, not a ref: a cache that loads after the first render must re-render to show.
  const [cached, setCached] = useState<CachedData | null>(null);

  // Load cache on mount
  useEffect(() => {
    if (!enabled) return;
    const storage = loadStorage();
    if (!storage) return;
    let active = true;

    storage
      .getItem(CACHE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        try {
          setCached(JSON.parse(raw) as CachedData);
        } catch {
          // A corrupt cache is the same as no cache.
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [enabled]);

  // Persist the latest live data at most once per interval. A trailing write
  // (not a debounce) so a feed that never pauses still gets cached.
  const latestRef = useRef<CachedData | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!enabled || topTokens.length === 0) return;
    latestRef.current = { topTokens, traderEdges, timestamp: Date.now() };
    if (timerRef.current !== undefined) return;
    timerRef.current = setTimeout(() => {
      timerRef.current = undefined;
      writeCache(latestRef.current);
    }, PERSIST_INTERVAL_MS);
  }, [enabled, topTokens, traderEdges]);

  // Flush a pending write when the view goes away.
  useEffect(
    () => () => {
      if (timerRef.current === undefined) return;
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
      writeCache(latestRef.current);
    },
    [],
  );

  return {
    cachedTokens: topTokens.length > 0 ? topTokens : (cached?.topTokens ?? []),
    cachedEdges: traderEdges.length > 0 ? traderEdges : (cached?.traderEdges ?? []),
  };
}
