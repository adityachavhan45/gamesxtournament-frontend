"use client";

import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

interface ApiState<T> {
  key: string | null;
  data: T | undefined;
  error: Error | null;
}

/* ---------- First data sent by the server (components/layout/ApiSeed), keyed by lib/api/cacheKeys ---------- */

type Seed = Readonly<Record<string, unknown>>;
const EMPTY_SEED: Seed = {};
const SeedContext = createContext<Seed>(EMPTY_SEED);

/** Makes server-fetched data available to useApi/useGames below it (merged with any outer seed). */
export function ApiSeedProvider({ data, children }: { data: Seed; children: ReactNode }) {
  const parent = useContext(SeedContext);
  const value = useMemo(() => (parent === EMPTY_SEED ? data : { ...parent, ...data }), [parent, data]);
  return createElement(SeedContext.Provider, { value }, children);
}

/** Server-sent data for this cache key, if the page sent any. */
export function useSeed<T>(cacheKey: string | undefined): T | undefined {
  const seed = useContext(SeedContext);
  return cacheKey !== undefined && Object.hasOwn(seed, cacheKey) ? (seed[cacheKey] as T) : undefined;
}

/* ---------- Shared in-memory cache for this tab (same data shows instantly on every component and page) ---------- */

const cache = new Map<string, { data: unknown }>();
const inflight = new Map<string, Promise<unknown>>();
const listeners = new Set<() => void>();

function writeCache(key: string, data: unknown) {
  if (cache.get(key)?.data === data) return;
  cache.set(key, { data });
  listeners.forEach((l) => l());
}

function subscribeCache(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const noEntry = () => undefined;

interface Options {
  /**
   * Shares the result with every component using the same key (see lib/api/cacheKeys), shows the last
   * known data (or the server-sent data) at once, and refreshes it in the background. Identical requests
   * running at the same time are sent once.
   */
  cacheKey?: string;
}

/**
 * Runs an async fetcher whenever `key` changes. `loading` is derived
 * (no synchronous setState inside the effect).
 */
export function useApi<T>(fetcher: () => Promise<T>, key: string, { cacheKey }: Options = {}) {
  const [reload, setReload] = useState(0);
  const fullKey = `${key}::${reload}`;
  const [state, setState] = useState<ApiState<T>>({ key: null, data: undefined, error: null });
  const seed = useSeed<T>(cacheKey);
  const getEntry = useCallback(() => (cacheKey === undefined ? undefined : cache.get(cacheKey)), [cacheKey]);
  // The server render and hydration use no cache entry; React re-renders with it right after.
  const entry = useSyncExternalStore(subscribeCache, getEntry, noEntry);

  useEffect(() => {
    let active = true;
    let request: Promise<T>;
    if (cacheKey === undefined) {
      request = fetcher();
    } else {
      // Join a request for the same data that is already running (not for an explicit refetch).
      const running = reload === 0 ? (inflight.get(cacheKey) as Promise<T> | undefined) : undefined;
      if (running) {
        request = running;
      } else {
        const started = fetcher();
        inflight.set(cacheKey, started);
        const clear = () => {
          if (inflight.get(cacheKey) === started) inflight.delete(cacheKey);
        };
        started.then(clear, clear);
        request = started;
      }
    }
    request.then(
      (data) => {
        if (cacheKey !== undefined) writeCache(cacheKey, data);
        if (active) setState({ key: fullKey, data, error: null });
      },
      (error: unknown) => {
        if (active)
          setState((s) => ({
            key: fullKey,
            data: s.data,
            error: error instanceof Error ? error : new Error(String(error)),
          }));
      },
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  const refetch = useCallback(() => setReload((r) => r + 1), []);
  const loading = state.key !== fullKey;
  // Newest first: the shared cache (every fetch for this key lands there), then the server-sent data,
  // then this component's own last result (keeps the previous list visible while new filters load).
  const data = entry !== undefined ? (entry.data as T) : seed !== undefined ? seed : state.data;
  // Showing another key's data (e.g. the previous filters' list) while this one loads for the first time.
  // A background refresh of data already known for this key doesn't count, so the page isn't dimmed on every visit.
  const switching = loading && entry === undefined && seed === undefined && data !== undefined;

  return {
    data,
    error: state.error,
    loading,
    /** true while the data shown belongs to a previous key (dim it); false during a background refresh */
    switching,
    /** true only on the very first load (keeps stale data visible on refetch) */
    initialLoading: loading && data === undefined,
    refetch,
    setData: (updater: (d: T | undefined) => T) => {
      const next = updater(data);
      if (cacheKey !== undefined) writeCache(cacheKey, next);
      setState((s) => ({ ...s, data: next }));
    },
  };
}
