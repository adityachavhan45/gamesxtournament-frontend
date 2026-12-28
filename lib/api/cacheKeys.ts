import { query, seg } from "./http";
import type { PostType, TournamentFilters } from "../types";

/**
 * Keys for the shared client cache (hooks/useApi) and the server-sent first data (components/layout/ApiSeed).
 * Each key is the API path the matching lib/api function calls, so the server and the browser use the same key.
 */
export const cacheKeys = {
  tournaments: (filters: TournamentFilters = {}) => `/tournaments${query({ ...filters })}`,
  stats: () => "/tournaments/stats",
  results: (id: string) => `/tournaments/${seg(id)}/results`,
  teams: (id: string) => `/tournaments/${seg(id)}/teams`,
  games: (includeInactive = false) => `/games${includeInactive ? "?all=1" : ""}`,
  game: (id: string) => `/games/${seg(id)}`,
  gameCounts: () => "/games/counts",
  postList: (type: PostType, category: string | undefined, page: number, pageSize: number) => `/posts/${type}${query({ category, page, pageSize })}`,
  postCategories: (type: PostType) => `/posts/${type}/categories`,
  latestPosts: (type: PostType, count: number) => `/posts/${type}/latest${query({ count })}`,
  post: (type: PostType, slug: string) => `/posts/${type}/${seg(slug)}`,
  relatedPosts: (type: PostType, slug: string, count: number) => `/posts/${type}/${seg(slug)}/related${query({ count })}`,
};

/** Filters used by the home page (hero + carousel share one request). */
export const UPCOMING_FILTERS: TournamentFilters = { status: "upcoming", sort: "start" };
export const LIVE_FILTERS: TournamentFilters = { status: "live" };
/** Tournaments page with no filters in the URL. */
export const DEFAULT_EXPLORER_FILTERS: TournamentFilters = { sort: "start" };
/** Blog/news index page size (components/blog/PostsIndex). */
export const POSTS_PAGE_SIZE = 7;
/** Home page "Latest news" count. */
export const LATEST_NEWS_COUNT = 3;
/** Related posts under an article. */
export const RELATED_COUNT = 3;
/** A game page's tournament lists (components/game/GameDetail). */
export const gameUpcomingFilters = (game: string): TournamentFilters => ({ game, status: "upcoming", sort: "start" });
export const gameLiveFilters = (game: string): TournamentFilters => ({ game, status: "live" });
