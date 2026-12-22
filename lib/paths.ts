import type { Game, Post, Tournament } from "./types";

/** Public URLs use the SEO slug; the id still works as a fallback for old links. */
export const gamePath = (g: Pick<Game, "id" | "slug">) => `/games/${g.slug || g.id}`;
export const tournamentPath = (t: Pick<Tournament, "id" | "slug">) => `/tournaments/${t.slug || t.id}`;
export const postPath = (p: Pick<Post, "type" | "slug">) => `/${p.type}/${p.slug}`;
export const leaderboardPath = (t: Pick<Tournament, "id" | "slug">) => `/leaderboard/${t.slug || t.id}`;
