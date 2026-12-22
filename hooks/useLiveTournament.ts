"use client";

import { useEffect, useRef, useState } from "react";
import { tournamentsApi } from "@/lib/api";
import type { LiveTournamentState } from "@/lib/types";

interface Options {
  /** Poll interval for the mock transport (ms). */
  intervalMs?: number;
  /** Fired once when room ID/password become visible to this user. */
  onRoomReleased?: () => void;
}

/**
 * Realtime tournament state. Currently simulated with setInterval polling of
 * the mock API (slots fill, room released, leaderboard changes).
 * Swap the transport for Socket.io later, keep the returned shape.
 */
export function useLiveTournament(id: string, { intervalMs = 5000, onRoomReleased }: Options = {}): LiveTournamentState & { refresh: () => void } {
  const [state, setState] = useState<LiveTournamentState & { id: string | null }>({
    id: null,
    tournament: null,
    results: [],
    isLive: false,
    roomReleased: false,
    lastUpdated: null,
    loading: true,
  });
  const releasedRef = useRef<boolean | null>(null);
  const callbackRef = useRef(onRoomReleased);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    callbackRef.current = onRoomReleased;
  });

  useEffect(() => {
    let active = true;
    releasedRef.current = null;

    async function poll() {
      try {
        const snap = await tournamentsApi.getLiveSnapshot(id);
        if (!active) return;
        const released = !!snap.tournament?.roomId;
        if (releasedRef.current === false && released) callbackRef.current?.();
        releasedRef.current = released;
        setState({
          id,
          tournament: snap.tournament,
          results: snap.results,
          isLive: snap.tournament?.status === "live",
          roomReleased: released,
          lastUpdated: Date.now(),
          loading: false,
        });
      } catch {
        /* keep last good state; next tick retries */
      }
    }

    poll();
    const timer = setInterval(poll, intervalMs);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id, intervalMs, tick]);

  const { id: stateId, ...rest } = state;
  return {
    ...rest,
    loading: stateId !== id,
    refresh: () => setTick((t) => t + 1),
  };
}
