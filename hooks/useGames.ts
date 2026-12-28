"use client";

import { useSyncExternalStore } from "react";
import { gamesApi } from "@/lib/api";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { useSeed } from "./useApi";
import type { Game } from "@/lib/types";

/** Shared, cached list of all games (incl. inactive) so labels resolve everywhere. */
interface GamesState {
  games: Game[] | null;
  failed: boolean;
}

let state: GamesState = { games: null, failed: false };
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: GamesState) {
  state = next;
  listeners.forEach((l) => l());
}

function load() {
  if (!inflight) {
    inflight = gamesApi
      .list(true)
      .then((games) => emit({ games, failed: false }))
      .catch(() => {
        // Keep any games we already had; let the next subscriber or retry() try again.
        inflight = null;
        emit({ games: state.games, failed: true });
      });
  }
}

function subscribe(l: () => void) {
  listeners.add(l);
  load();
  return () => {
    listeners.delete(l);
  };
}

const SERVER_STATE: GamesState = { games: null, failed: false };
const getSnapshot = () => state;
const getServerSnapshot = () => SERVER_STATE;

/** Call after admins add/edit games. */
export function invalidateGames() {
  inflight = null;
  load();
}

export function useGames() {
  const { games: loaded, failed } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // Until the browser's own request returns, use the list the server sent with the page (if any).
  const seeded = useSeed<Game[]>(cacheKeys.games(true));
  const games = loaded ?? seeded ?? null;
  const all = games ?? [];
  return {
    loading: games === null && !failed,
    /** true when the games couldn't be loaded (e.g. backend down). */
    error: games === null && failed,
    retry: invalidateGames,
    games: all,
    activeGames: all.filter((g) => g.active),
    getGame: (id: string) => games?.find((g) => g.id === id),
  };
}
