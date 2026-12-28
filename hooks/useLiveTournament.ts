"use client";

import { useEffect, useRef, useState } from "react";
import { tournamentsApi } from "@/lib/api";
import { cacheKeys } from "@/lib/api/cacheKeys";
import type { LiveTournamentState, Result, Tournament } from "@/lib/types";
import { useSeed } from "./useApi";

/** Upcoming tournaments starting within this window are polled at the full rate. */
const SOON_MS = 30 * 60_000;
/** Poll interval for upcoming tournaments further away (slot counts still update). */
const UPCOMING_MS = 15_000;
/** Poll interval for completed/cancelled tournaments (results can still be corrected by an admin). */
const ENDED_MS = 30_000;

interface Options {
  /** Poll interval (ms), counted from the end of the previous request. */
  intervalMs?: number;
  /** Fired once when room ID/password become visible to this user. */
  onRoomReleased?: () => void;
  /** Tournament fetched on the server; with server-sent results (ApiSeed) the page shows at once. */
  initial?: Tournament | null;
}

/**
 * Realtime tournament state, polled from the API (slots fill, room released, leaderboard changes).
 * The next poll starts only after the previous one finished, so slow answers never pile up,
 * and polling pauses while the tab is hidden (it refreshes as soon as the tab is shown again).
 * Swap the transport for Socket.io later, keep the returned shape.
 */
export function useLiveTournament(id: string, { intervalMs = 5000, onRoomReleased, initial }: Options = {}): LiveTournamentState & { refresh: () => void } {
  const seededResults = useSeed<Result[]>(cacheKeys.results(id));
  const [state, setState] = useState<LiveTournamentState & { id: string | null }>(() =>
    initial && seededResults
      ? {
          id,
          tournament: initial,
          results: seededResults,
          isLive: initial.status === "live",
          roomReleased: !!initial.roomId,
          lastUpdated: null,
          loading: false,
        }
      : {
          id: null,
          tournament: null,
          results: [],
          isLive: false,
          roomReleased: false,
          lastUpdated: null,
          loading: true,
        },
  );
  const releasedRef = useRef<boolean | null>(null);
  const callbackRef = useRef(onRoomReleased);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    callbackRef.current = onRoomReleased;
  });

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = false;
    releasedRef.current = null;

    let last: Tournament | null = null;

    /** Every `intervalMs` while it matters (live, or starting within 30 min: slots fill, room is released); less often otherwise. */
    function nextDelay() {
      if (!last || last.status === "live") return intervalMs;
      if (last.status === "upcoming") return new Date(last.startTime).getTime() - Date.now() <= SOON_MS ? intervalMs : Math.max(intervalMs, UPCOMING_MS);
      return Math.max(intervalMs, ENDED_MS);
    }

    function schedule() {
      clearTimeout(timer);
      if (active && !document.hidden) timer = setTimeout(poll, nextDelay());
    }

    async function poll() {
      if (running) return;
      running = true;
      try {
        const snap = await tournamentsApi.getLiveSnapshot(id);
        if (!active) return;
        last = snap.tournament;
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
      } finally {
        running = false;
        schedule();
      }
    }

    function onVisibility() {
      if (document.hidden) clearTimeout(timer);
      else {
        clearTimeout(timer);
        void poll();
      }
    }

    void poll();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [id, intervalMs, tick]);

  const { id: stateId, ...rest } = state;
  return {
    ...rest,
    loading: stateId !== id,
    refresh: () => setTick((t) => t + 1),
  };
}
