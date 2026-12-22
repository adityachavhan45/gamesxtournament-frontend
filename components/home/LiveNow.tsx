"use client";

import { Radio } from "lucide-react";
import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { TournamentCard, TournamentGridSkeleton } from "@/components/tournament/TournamentCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { CARD_ROW } from "@/lib/format";

export function LiveNow() {
  const { data, initialLoading } = useApi(() => tournamentsApi.list({ status: "live" }), "live");
  if (initialLoading) return <TournamentGridSkeleton count={2} />;
  if (!data?.length) return <EmptyState icon={<Radio className="size-6" />} title="No matches live right now" description="Check upcoming tournaments and grab a slot." />;
  return (
    <div className={CARD_ROW}>
      {data.map((t) => (
        <TournamentCard key={t.id} tournament={t} />
      ))}
    </div>
  );
}
