import { ApiError } from "./db";
import { api, orNull, query, seg } from "./http";
import type { JoinInput, PublicStats, Registration, Result, Tournament, TournamentFilters } from "../types";

/**
 * Tournaments, results, stats and registrations all come from the backend.
 * Joining pays the entry fee from the player's wallet (server-side).
 */
export const ROOM_RELEASE_MS = 15 * 60_000;

export async function list(filters: TournamentFilters = {}): Promise<Tournament[]> {
  const { tournaments } = await api<{ tournaments: Tournament[] }>(`/tournaments${query({ ...filters })}`);
  return tournaments;
}

export async function getById(id: string): Promise<Tournament | null> {
  const r = await orNull(api<{ tournament: Tournament }>(`/tournaments/${seg(id)}`));
  return r ? r.tournament : null;
}

export async function getRegisteredTeams(id: string): Promise<Pick<Registration, "id" | "teamName" | "players">[]> {
  const { teams } = await api<{ teams: Pick<Registration, "id" | "teamName" | "players">[] }>(`/tournaments/${seg(id)}/teams`);
  return teams;
}

/** My registration + room details (only once released, 15 min before start). null when not joined / logged out. */
export interface MyTournamentEntry {
  registration: Registration;
  room: { roomId: string; roomPass: string } | null;
}

export async function myRegistration(id: string): Promise<MyTournamentEntry | null> {
  try {
    const r = await api<{ registration: Registration | null; room: MyTournamentEntry["room"] }>(`/tournaments/${seg(id)}/my-registration`);
    return r.registration ? { registration: r.registration, room: r.room } : null;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) return null;
    throw e;
  }
}

/** Joins and pays the entry fee from the wallet. Returns the new registration and wallet balance. */
export async function join(id: string, input: JoinInput): Promise<{ registration: Registration; balance: number }> {
  return api<{ registration: Registration; balance: number }>(`/tournaments/${seg(id)}/join`, { method: "POST", json: input });
}

export async function getResults(id: string): Promise<Result[]> {
  const r = await orNull(api<{ results: Result[] }>(`/tournaments/${seg(id)}/results`));
  return r?.results ?? [];
}

/** Current tournament + results, polled by useLiveTournament. */
export async function getLiveSnapshot(id: string): Promise<{ tournament: Tournament | null; results: Result[] }> {
  // Both at once instead of one after the other (results are [] when the tournament doesn't exist).
  const [tournament, results] = await Promise.all([getById(id), getResults(id)]);
  return { tournament, results: tournament ? results : [] };
}

/** Public platform totals for the home page. */
export async function publicStats(): Promise<PublicStats> {
  const { stats } = await api<{ stats: PublicStats }>("/tournaments/stats");
  return stats;
}
