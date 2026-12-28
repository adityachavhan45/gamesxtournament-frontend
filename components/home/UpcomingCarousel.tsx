"use client";

import { useRef } from "react";
import { CalendarClock, ChevronLeft, ChevronRight } from "lucide-react";
import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, UPCOMING_FILTERS } from "@/lib/api/cacheKeys";
import { TournamentCard, TournamentCardSkeleton } from "@/components/tournament/TournamentCard";
import { EmptyState } from "@/components/ui/EmptyState";

export function UpcomingCarousel() {
  const { data, initialLoading } = useApi(() => tournamentsApi.list(UPCOMING_FILTERS), "upcoming", { cacheKey: cacheKeys.tournaments(UPCOMING_FILTERS) });
  const track = useRef<HTMLUListElement>(null);

  function scroll(dir: 1 | -1) {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  }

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
    <div className="relative" aria-roledescription="carousel" aria-label="Upcoming tournaments">
      <ul ref={track} className="scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
        {data.map((t) => (
          <li key={t.id} className={`${data.length === 1 ? "w-full" : "w-[85%]"} shrink-0 snap-start sm:w-[48%] lg:w-[32%]`}>
            <TournamentCard tournament={t} className="h-full" />
          </li>
        ))}
      </ul>
      <div className="mt-3 hidden justify-end gap-2 sm:flex">
        <button type="button" onClick={() => scroll(-1)} aria-label="Previous tournaments" className="flex size-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-muted/50 hover:text-fg">
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label="Next tournaments" className="flex size-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-muted/50 hover:text-fg">
          <ChevronRight className="size-5" />
        </button>
      </div>
    </div>
  );
}
