"use client";

import { Users } from "lucide-react";
import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonList } from "@/components/ui/Skeleton";

export function RegisteredTeams({ tournamentId, refreshKey }: { tournamentId: string; refreshKey: number }) {
  const { data, initialLoading } = useApi(() => tournamentsApi.getRegisteredTeams(tournamentId), `${tournamentId}:${refreshKey}`, { cacheKey: cacheKeys.teams(tournamentId) });
  if (initialLoading) return <SkeletonList count={4} className="space-y-2" itemClassName="h-11" />;
  if (!data?.length) return <EmptyState icon={<Users className="size-6" />} title="No teams yet" description="Be the first to register." />;
  return (
    <ol className="grid gap-2 sm:grid-cols-2">
      {data.map((team, i) => (
        <li key={team.id} className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2">
          <span className="w-6 text-right text-xs tabular-nums text-muted">{i + 1}.</span>
          <span className="flex-1 truncate font-medium">{team.teamName}</span>
          <span className="text-xs text-muted">{team.players.map((p) => p.ign).join(", ")}</span>
        </li>
      ))}
    </ol>
  );
}
