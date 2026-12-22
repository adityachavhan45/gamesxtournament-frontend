"use client";

import { Badge, LiveBadge } from "@/components/ui/Badge";
import { useGames } from "@/hooks/useGames";
import { teamSizeLabel } from "@/lib/format";
import type { TournamentStatus } from "@/lib/types";

export function useGameLabel(id: string) {
  const { getGame } = useGames();
  const g = getGame(id);
  return { name: g?.shortName ?? id.toUpperCase(), fullName: g?.name ?? id.toUpperCase(), tone: g?.tone ?? "primary", game: g };
}

export function GameBadge({ game }: { game: string }) {
  const { name, tone } = useGameLabel(game);
  return <Badge tone={tone}>{name}</Badge>;
}

export function TeamSizeBadge({ size }: { size: number }) {
  return <Badge>{teamSizeLabel(size)}</Badge>;
}

export function StatusBadge({ status }: { status: TournamentStatus }) {
  if (status === "live") return <LiveBadge />;
  const tone = status === "upcoming" ? "primary" : status === "cancelled" ? "danger" : "neutral";
  return <Badge tone={tone}>{status[0].toUpperCase() + status.slice(1)}</Badge>;
}
