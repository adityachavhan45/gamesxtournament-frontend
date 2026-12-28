"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { SearchX, X } from "lucide-react";
import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import type { TournamentFilters, TournamentStatus } from "@/lib/types";
import { useGames } from "@/hooks/useGames";
import { CARD_ROW, teamSizeLabel } from "@/lib/format";
import { Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { TournamentCard, TournamentGridSkeleton } from "./TournamentCard";
import { TournamentsByGame } from "./TournamentsByGame";

const STATUSES: TournamentStatus[] = ["upcoming", "live", "completed", "cancelled"];

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | undefined {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

export function TournamentsExplorer() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const { games: allGames } = useGames();

  const filters: TournamentFilters = {
    game: /^[a-z0-9]{2,20}$/.test(params.get("game") ?? "") ? params.get("game")! : undefined,
    teamSize: Number(params.get("size")) > 0 ? Number(params.get("size")) : undefined,
    status: pick(params.get("status"), STATUSES),
    price: pick(params.get("price"), ["free", "paid"] as const),
    sort: pick(params.get("sort"), ["start", "prize"] as const) ?? "start",
  };
  const games = allGames.filter((g) => g.active || g.id === filters.game);
  const selected = games.find((g) => g.id === filters.game);
  const teamSizes = selected ? selected.teamSizes : [...new Set(games.flatMap((g) => g.teamSizes))].sort((a, b) => a - b);
  const key = JSON.stringify(filters);
  const { data, initialLoading, switching } = useApi(() => tournamentsApi.list(filters), key, { cacheKey: cacheKeys.tournaments(filters) });

  function update(name: "game" | "size" | "status" | "price" | "sort", value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(name, value);
    else next.delete(name);
    if (name === "sort" && value === "start") next.delete("sort");
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  const hasFilters = !!(filters.game || filters.teamSize || filters.status || filters.price);

  return (
    <div className="space-y-5">
      <form role="search" aria-label="Filter tournaments" className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-surface p-3 sm:grid-cols-3 lg:grid-cols-5" onSubmit={(e) => e.preventDefault()}>
        <Select label="Game" value={filters.game ?? ""} onChange={(e) => update("game", e.target.value)} placeholder="All games" options={games.map((g) => ({ value: g.id, label: g.name }))} />
        <Select label="Team size" value={filters.teamSize ? String(filters.teamSize) : ""} onChange={(e) => update("size", e.target.value)} placeholder="Any size" options={teamSizes.map((n) => ({ value: String(n), label: teamSizeLabel(n) }))} />
        <Select label="Status" value={filters.status ?? ""} onChange={(e) => update("status", e.target.value)} placeholder="Any status" options={STATUSES.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))} />
        <Select label="Entry" value={filters.price ?? ""} onChange={(e) => update("price", e.target.value)} placeholder="Free & paid" options={[{ value: "free", label: "Free" }, { value: "paid", label: "Paid" }]} />
        <Select label="Sort by" value={filters.sort} onChange={(e) => update("sort", e.target.value)} containerClassName="col-span-2 sm:col-span-1" options={[{ value: "start", label: "Start time" }, { value: "prize", label: "Prize pool" }]} />
      </form>

      <div className="flex items-center justify-between text-sm text-muted" aria-live="polite">
        <span>{initialLoading ? "Loading…" : `${data?.length ?? 0} tournament${data?.length === 1 ? "" : "s"}`}</span>
        {hasFilters && (
          <Button variant="ghost" size="sm" icon={<X className="size-4" />} onClick={() => startTransition(() => router.replace(pathname, { scroll: false }))}>
            Clear filters
          </Button>
        )}
      </div>

      {initialLoading ? (
        <TournamentGridSkeleton />
      ) : !data?.length ? (
        <EmptyState
          icon={<SearchX className="size-6" />}
          title="No tournaments match these filters"
          description="Try a different game or mode, or clear the filters."
          action={hasFilters ? <Button variant="outline" onClick={() => router.replace(pathname, { scroll: false })}>Clear filters</Button> : undefined}
        />
      ) : filters.game ? (
        <div className={`${CARD_ROW} transition-opacity ${switching ? "opacity-60" : ""}`}>
          {data.map((t, i) => (
            <TournamentCard key={t.id} tournament={t} eager={i < 3} priority={i === 0} />
          ))}
        </div>
      ) : (
        // All games: one row per game, the game added first on top.
        <TournamentsByGame tournaments={data} eagerFirst heading="h2" className={`transition-opacity ${switching ? "opacity-60" : ""}`} />
      )}
    </div>
  );
}
