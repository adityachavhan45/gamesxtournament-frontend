import { api, orNull, seg } from "./http";
import type { Game } from "../types";

/** Games shown to players (active only unless `includeInactive`), sorted by name. */
export async function list(includeInactive = false): Promise<Game[]> {
  const { games } = await api<{ games: Game[] }>(`/games${includeInactive ? "?all=1" : ""}`);
  return games;
}

export async function getById(id: string): Promise<Game | null> {
  const r = await orNull(api<{ game: Game }>(`/games/${seg(id)}`));
  return r?.game ?? null;
}

/** Upcoming + live tournaments per game (home page cards). */
export async function tournamentCounts(): Promise<Record<string, number>> {
  const { counts } = await api<{ counts: Record<string, number> }>("/games/counts");
  return counts;
}
