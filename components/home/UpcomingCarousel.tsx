"use client";

import { useId, useRef } from "react";
import { CalendarClock, ChevronLeft, ChevronRight } from "lucide-react";
import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useGames } from "@/hooks/useGames";
import { cacheKeys, UPCOMING_FILTERS } from "@/lib/api/cacheKeys";
import type { Tournament } from "@/lib/types";
import { TournamentCard, TournamentCardSkeleton } from "@/components/tournament/TournamentCard";
import { useGameLabel } from "@/components/tournament/GameBadge";
import { groupByGame } from "@/components/tournament/TournamentsByGame";
import { EmptyState } from "@/components/ui/EmptyState";

/** Upcoming tournaments: one carousel row per game (the game added first on top). */
export function UpcomingCarousel() {
  const { data, initialLoading } = useApi(() => tournamentsApi.list(UPCOMING_FILTERS), "upcoming", { cacheKey: cacheKeys.tournaments(UPCOMING_FILTERS) });
  const { games } = useGames();

  if (initialLoading) {
    return (
      <div className="flex gap-4 overflow-hidden" role="status" aria-label="Loading upcoming tournaments">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-[85%] shrink-0 sm:w-[48%] lg:w-[32%]">
            <TournamentCardSkeleton />
          </div>
        ))}
      </div>
    );
  }
  if (!data?.length) return <EmptyState icon={<CalendarClock className="size-6" />} title="No upcoming tournaments" description="New lobbies are added every day. Check back soon." />;

  return (
    <div className="space-y-8">
      {groupByGame(data, games).map((g) => (
        <GameCarousel key={g.gameId} gameId={g.gameId} items={g.items} />
      ))}
    </div>
  );
}

function GameCarousel({ gameId, items }: { gameId: string; items: Tournament[] }) {
  const headingId = useId();
  const { fullName } = useGameLabel(gameId);
  const track = useRef<HTMLUListElement>(null);

  function scroll(dir: 1 | -1) {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  }

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 id={headingId} className="font-display text-lg font-semibold tracking-tight">
          {fullName}
        </h3>
        <span className="text-sm text-muted">
          {items.length} tournament{items.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className="relative" aria-roledescription="carousel" aria-label={`Upcoming ${fullName} tournaments`}>
        <ul ref={track} className="scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
          {items.map((t) => (
            <li key={t.id} className={`${items.length === 1 ? "w-full" : "w-[85%]"} shrink-0 snap-start sm:w-[48%] lg:w-[32%]`}>
              <TournamentCard tournament={t} className="h-full" />
            </li>
          ))}
        </ul>
        {/* Arrows only when the row can scroll: more than 2 cards on tablets, more than 3 on desktop. */}
        {items.length > 2 && (
          <div className={`mt-3 hidden justify-end gap-2 sm:flex ${items.length <= 3 ? "lg:hidden" : ""}`}>
            <button type="button" onClick={() => scroll(-1)} aria-label={`Previous ${fullName} tournaments`} className="flex size-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-muted/50 hover:text-fg">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => scroll(1)} aria-label={`Next ${fullName} tournaments`} className="flex size-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-muted/50 hover:text-fg">
              <ChevronRight className="size-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
