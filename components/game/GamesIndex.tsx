"use client";

import Link from "next/link";
import { ArrowRight, Gamepad2 } from "lucide-react";
import { gamesApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { useGames } from "@/hooks/useGames";
import { CARD_ROW, PLATFORM_LABEL, teamSizeLabel } from "@/lib/format";
import { gameImage } from "@/lib/images";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Photo } from "@/components/ui/Photo";
import { Skeleton } from "@/components/ui/Skeleton";
import { gamePath } from "@/lib/paths";

export function GamesIndexSkeleton() {
  return (
    <ul className={CARD_ROW} role="status" aria-label="Loading games">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i}>
          <Skeleton className="h-72 w-full rounded-xl" />
        </li>
      ))}
    </ul>
  );
}

/** Every active game as a card; each opens /games/<id>. */
export function GamesIndex() {
  const { activeGames, loading, error, retry } = useGames();
  const counts = useApi(() => gamesApi.tournamentCounts(), "game-counts", { cacheKey: cacheKeys.gameCounts() });

  if (loading) return <GamesIndexSkeleton />;
  if (error)
    return (
      <EmptyState
        icon={<Gamepad2 className="size-6" />}
        title="Couldn't load games"
        description="Please check your connection and try again."
        action={<Button onClick={retry}>Try again</Button>}
      />
    );
  if (!activeGames.length) return <EmptyState icon={<Gamepad2 className="size-6" />} title="No games yet" description="Games will appear here as soon as they're added." />;

  return (
    <ul className={CARD_ROW}>
      {activeGames.map((g, i) => {
        const open = counts.data?.[g.id] ?? 0;
        return (
          <li key={g.id}>
            <Link href={gamePath(g)} className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-muted/40">
              <div className="relative">
                <Photo image={gameImage(g)} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" eager={i < 3} priority={i === 0} decorative className="aspect-5/2" imgClassName="transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 bg-linear-to-t from-surface via-surface/10 to-transparent" aria-hidden />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold leading-tight">{g.name}</h2>
                    <p className="mt-1 text-sm text-muted">{PLATFORM_LABEL[g.platform]}</p>
                  </div>
                  <Badge tone={g.tone}>{g.shortName}</Badge>
                </div>
                <p className="text-xs text-muted">{g.teamSizes.map(teamSizeLabel).join(" · ")}</p>
                <div className="mt-auto flex items-center justify-between border-t border-border pt-3 text-sm">
                  <span className={open ? "font-medium text-success" : "text-muted"}>{counts.data ? (open ? `${open} open tournament${open === 1 ? "" : "s"}` : "No open tournaments") : "…"}</span>
                  <span className="flex items-center gap-1 font-medium text-primary">
                    View game <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
