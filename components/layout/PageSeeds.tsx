import type { ReactNode } from "react";
import { ApiSeed } from "./ApiSeed";
import { cacheKeys, gameLiveFilters, gameUpcomingFilters, RELATED_COUNT } from "@/lib/api/cacheKeys";
import type { PostType } from "@/lib/types";

/** Same rule as the backend's public lookups; anything else is not fetched on the server. */
const KEY_RE = /^[a-z0-9-]{1,80}$/;

/** A blog/news article and its related posts, sent with the page. */
export async function PostSeed({ type, params, children }: { type: PostType; params: Promise<{ slug: string }>; children: ReactNode }) {
  const { slug } = await params;
  const specs = KEY_RE.test(slug)
    ? ([
        [cacheKeys.post(type, slug), "post"],
        [cacheKeys.relatedPosts(type, slug, RELATED_COUNT), "posts"],
      ] as const)
    : [];
  return <ApiSeed specs={specs}>{children}</ApiSeed>;
}

/** A game page's upcoming and live tournaments, sent with the page. */
export function GameTournamentsSeed({ gameId, children }: { gameId: string | null | undefined; children: ReactNode }) {
  const specs = gameId
    ? ([
        [cacheKeys.tournaments(gameUpcomingFilters(gameId)), "tournaments"],
        [cacheKeys.tournaments(gameLiveFilters(gameId)), "tournaments"],
      ] as const)
    : [];
  return <ApiSeed specs={specs}>{children}</ApiSeed>;
}

/** A tournament's results (leaderboard page), sent with the page. */
export async function ResultsSeed({ params, children }: { params: Promise<{ id: string }>; children: ReactNode }) {
  const { id } = await params;
  return <ApiSeed specs={KEY_RE.test(id) ? [[cacheKeys.results(id), "results"]] : []}>{children}</ApiSeed>;
}
