"use client";

import Link from "next/link";
import { ArrowRight, Gamepad2 } from "lucide-react";
import { gamesApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { useGames } from "@/hooks/useGames";
import { GAME_TILE_ROW, PLATFORM_LABEL } from "@/lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Photo } from "@/components/ui/Photo";
import { gameImage } from "@/lib/images";
import { gamePath } from "@/lib/paths";

export function GameSelector() {
  const { activeGames, loading } = useGames();
  const counts = useApi(() => gamesApi.tournamentCounts(), "game-counts", { cacheKey: cacheKeys.gameCounts() });

  if (loading) {
    return (
      <div className={GAME_TILE_ROW} role="status" aria-label="Loading games">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="aspect-4/5 rounded-xl" />
        ))}
      </div>
    );
  }
  if (!activeGames.length) return <EmptyState icon={<Gamepad2 className="size-6" />} title="No games yet" description="Games will appear here once tournaments are scheduled." />;

  return (
    <ul className={GAME_TILE_ROW}>
      {activeGames.map((g) => {
        const n = counts.data?.[g.id] ?? 0;
        return (
          <li key={g.id}>
            <Link
              href={gamePath(g)}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-muted/40"
            >
              {/* game cover (uploaded image, or the platform photo when none is set) */}
              <span className="relative block aspect-4/3 overflow-hidden">
                <Photo image={gameImage(g)} sizes="(min-width: 768px) 250px, (min-width: 640px) 33vw, 50vw" decorative className="h-full w-full" imgClassName="transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-surface to-transparent" aria-hidden />
                {counts.data && n > 0 && (
                  <span className="absolute right-2 top-2 rounded-full bg-bg/75 px-2 py-0.5 text-[11px] font-medium text-success ring-1 ring-white/10 backdrop-blur">
                    {n} open
                  </span>
                )}
              </span>
              <span className="flex flex-1 items-center justify-between gap-2 px-3 pb-3 pt-2 sm:px-4">
                <span className="min-w-0">
                  <span className="line-clamp-2 font-medium leading-tight text-fg">{g.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {PLATFORM_LABEL[g.platform]}
                    {counts.data && n === 0 ? " · No lobbies yet" : ""}
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
