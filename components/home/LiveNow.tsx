"use client";

import { Radio } from "lucide-react";
import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, LIVE_FILTERS } from "@/lib/api/cacheKeys";
import { TournamentGridSkeleton } from "@/components/tournament/TournamentCard";
import { TournamentsByGame } from "@/components/tournament/TournamentsByGame";
import { EmptyState } from "@/components/ui/EmptyState";

/** Live tournaments, one row per game (the game added first on top). */
export function LiveNow() {
  const { data, initialLoading } = useApi(() => tournamentsApi.list(LIVE_FILTERS), "live", { cacheKey: cacheKeys.tournaments(LIVE_FILTERS) });
  if (initialLoading) return <TournamentGridSkeleton count={2} />;
  if (!data?.length) return <EmptyState icon={<Radio className="size-6" />} title="No matches live right now" description="Check upcoming tournaments and grab a slot." />;
  return <TournamentsByGame tournaments={data} />;
}
