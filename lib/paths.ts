import type { Channel, Game, Post, Tournament } from "./types";

/** Public URLs use the SEO slug; the id still works as a fallback for old links. */
export const gamePath = (g: Pick<Game, "id" | "slug">) => `/games/${g.slug || g.id}`;
export const tournamentPath = (t: Pick<Tournament, "id" | "slug">) => `/tournaments/${t.slug || t.id}`;
export const postPath = (p: Pick<Post, "type" | "slug">) => `/${p.type}/${p.slug}`;
export const leaderboardPath = (t: Pick<Tournament, "id" | "slug">) => `/leaderboard/${t.slug || t.id}`;

/** Admin URLs use the slug too. The id is used only when the slug would clash with /new or be read as an id. */
const adminKey = (x: { id: string; slug?: string }) => (x.slug && x.slug !== "new" && !/^\d+$/.test(x.slug) ? x.slug : x.id);
/** Everything for the mobile app lives under this route. */
export const ADMIN_APP_PATH = "/admin/dashboard/mobile-app";
/** Admin area of a channel: `${adminBase(channel)}/tournaments`, `/withdrawals`. */
export const adminBase = (channel: Channel) => (channel === "app" ? ADMIN_APP_PATH : "/admin");
export const adminTournamentPath = (t: Pick<Tournament, "id" | "slug">, channel: Channel) => `${adminBase(channel)}/tournaments/${adminKey(t)}`;
export const adminGamePath = (g: Pick<Game, "id" | "slug">) => `/admin/games/${adminKey(g)}`;
export const adminPostPath = (p: Pick<Post, "id" | "type" | "slug">) => `/admin/${p.type}/${adminKey(p)}`;
