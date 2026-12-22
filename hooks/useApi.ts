"use client";

import { useCallback, useEffect, useState } from "react";

interface ApiState<T> {
  key: string | null;
  data: T | undefined;
  error: Error | null;
}

/**
 * Runs an async fetcher whenever `key` changes. `loading` is derived
 * (no synchronous setState inside the effect).
 */
export function useApi<T>(fetcher: () => Promise<T>, key: string) {
  const [reload, setReload] = useState(0);
  const fullKey = `${key}::${reload}`;
  const [state, setState] = useState<ApiState<T>>({ key: null, data: undefined, error: null });

  useEffect(() => {
    let active = true;
    fetcher().then(
      (data) => {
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

  return {
    data: state.data,
    error: state.error,
    loading,
    /** true only on the very first load (keeps stale data visible on refetch) */
    initialLoading: loading && state.data === undefined,
    refetch,
    setData: (updater: (d: T | undefined) => T) =>
      setState((s) => ({ ...s, data: updater(s.data) })),
  };
}
