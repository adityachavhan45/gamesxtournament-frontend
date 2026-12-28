"use client";

import { useId } from "react";
import { useGames } from "@/hooks/useGames";
import { CARD_ROW } from "@/lib/format";
import type { Game, Tournament } from "@/lib/types";
import { useGameLabel } from "./GameBadge";
import { TournamentCard } from "./TournamentCard";

/** Same card row as elsewhere, but starting at the left (under the game name) from tablet width up. */
const ROW = `${CARD_ROW} sm:justify-start`;

interface GameGroup {
  gameId: string;
  items: Tournament[];
}

/**
 * Splits tournaments into one group per game, keeping their order inside each group.
 * Groups follow the order the games were added (oldest first); games without a date keep the list's order,
 * unknown games go last.
 */
export function groupByGame(tournaments: Tournament[], games: Game[]): GameGroup[] {
  const added = [...games].sort((a, b) => (a.createdAt && b.createdAt ? a.createdAt.localeCompare(b.createdAt) : 0));
  const rank = new Map(added.map((g, i) => [g.id, i]));
  const groups = new Map<string, Tournament[]>();
  for (const t of tournaments) {
    const list = groups.get(t.game);
    if (list) list.push(t);
    else groups.set(t.game, [t]);
  }
  return [...groups]
    .map(([gameId, items]) => ({ gameId, items }))
    .sort((a, b) => (rank.get(a.gameId) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.gameId) ?? Number.MAX_SAFE_INTEGER) || a.gameId.localeCompare(b.gameId));
}

function GameRow({ gameId, items, firstIndex, eagerFirst, Heading }: GameGroup & { firstIndex: number; eagerFirst: boolean; Heading: "h2" | "h3" }) {
  const headingId = useId();
  const { fullName } = useGameLabel(gameId);
  return (
    <section aria-labelledby={headingId}>
      <div className="mx-auto mb-3 flex max-w-5xl items-baseline justify-between gap-3">
        <Heading id={headingId} className="font-display text-lg font-semibold tracking-tight">
          {fullName}
        </Heading>
        <span className="text-sm text-muted">
          {items.length} tournament{items.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className={ROW}>
        {items.map((t, i) => (
          <TournamentCard key={t.id} tournament={t} eager={eagerFirst && firstIndex + i < 3} priority={eagerFirst && firstIndex + i === 0} />
        ))}
      </div>
    </section>
  );
}

/** Tournaments in one row per game (the game added first on top). `eagerFirst`: load the first cards' images at once (top of the page). `heading`: level of the game names under the page's headings. */
export function TournamentsByGame({ tournaments, className, eagerFirst = false, heading = "h3" }: { tournaments: Tournament[]; className?: string; eagerFirst?: boolean; heading?: "h2" | "h3" }) {
  const { games } = useGames();
  const groups = groupByGame(tournaments, games);
  const firstIndexes = groups.map((_, i) => groups.slice(0, i).reduce((n, g) => n + g.items.length, 0));
  return (
    <div className={`space-y-8 ${className ?? ""}`}>
      {groups.map((g, i) => (
        <GameRow key={g.gameId} gameId={g.gameId} items={g.items} firstIndex={firstIndexes[i]} eagerFirst={eagerFirst} Heading={heading} />
      ))}
    </div>
  );
}
