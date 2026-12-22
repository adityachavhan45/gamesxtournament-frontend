"use client";

import Link from "next/link";
import { CalendarDays, MapPin, Users } from "lucide-react";
import type { Tournament } from "@/lib/types";
import { CARD_ROW, cn, formatINR, formatIST, teamSizeLabel } from "@/lib/format";
import { Countdown } from "@/components/ui/Countdown";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge, useGameLabel } from "./GameBadge";
import { TONE_BAR } from "./gameTone";
import { Photo } from "@/components/ui/Photo";
import { tournamentImage } from "@/lib/images";
import { tournamentPath } from "@/lib/paths";
import { prizeHeadline } from "@/lib/prizes";

/** `eager`: the card is in the first row of a page (above the fold); `priority`: it holds the page's main image. */
export function TournamentCard({ tournament: t, className, eager, priority }: { tournament: Tournament; className?: string; eager?: boolean; priority?: boolean }) {
  const full = t.filledSlots >= t.slots;
  const { name, tone, game } = useGameLabel(t.game);
  const left = Math.max(0, t.slots - t.filledSlots);
  const prize = prizeHeadline(t);

  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-muted/40", className)}>
      <div className="relative">
        <Photo
          image={tournamentImage(t, game)}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
          eager={eager}
          priority={priority}
          decorative
          className="aspect-5/2"
          imgClassName="transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-linear-to-t from-surface via-surface/20 to-transparent" aria-hidden />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2 rounded-md bg-bg/75 px-2 py-1 text-xs backdrop-blur">
            <span className={cn("size-2 shrink-0 rounded-full", TONE_BAR[tone])} aria-hidden />
            <span className="truncate font-medium text-fg">{name}</span>
            <span className="text-muted" aria-hidden>·</span>
            <span className="shrink-0 text-fg/80">{teamSizeLabel(t.teamSize)}</span>
          </span>
          <span className="shrink-0 rounded-md bg-bg/75 backdrop-blur">
            <StatusBadge status={t.status} />
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4 pt-1">

        <div>
          <h3 className="font-display text-lg font-semibold leading-snug tracking-tight">
            <Link href={tournamentPath(t)} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none group-hover:text-fg">
              {t.title}
            </Link>
          </h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden /> {t.map}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="size-3.5" aria-hidden /> {formatIST(t.startTime)}
            </span>
          </p>
        </div>

        <dl className="grid grid-cols-3 divide-x divide-border rounded-lg border border-border text-center">
          <div className="px-2 py-2.5">
            <dt className="text-[11px] text-muted">Entry</dt>
            <dd className={cn("mt-0.5 text-sm font-semibold tabular-nums", t.entryFee === 0 && "text-success")}>{t.entryFee === 0 ? "Free" : formatINR(t.entryFee)}</dd>
          </div>
          <div className="px-2 py-2.5">
            <dt className="text-[11px] text-muted">{prize.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums">{prize.value}</dd>
            {prize.extra && <dd className="text-[11px] font-medium tabular-nums text-primary">{prize.extra}</dd>}
          </div>
          <div className="px-2 py-2.5">
            <dt className="text-[11px] text-muted">Slots</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums">
              {t.filledSlots}/{t.slots}
            </dd>
          </div>
        </dl>

        <div className="mt-auto space-y-2">
          <Progress value={t.filledSlots} max={t.slots} label={`${t.filledSlots} of ${t.slots} slots filled`} />
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="flex items-center gap-1">
              <Users className="size-3.5" aria-hidden />
              {full ? "Slots full" : `${left} slot${left === 1 ? "" : "s"} left`}
            </span>
            {t.status === "upcoming" && (
              <span>
                Starts in <Countdown target={t.startTime} className="text-fg" />
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function TournamentCardSkeleton() {
  return (
    <div className="space-y-4 overflow-hidden rounded-xl border border-border bg-surface p-4" aria-hidden>
      <Skeleton className="-mx-4 -mt-4 aspect-5/2 w-[calc(100%+2rem)] max-w-none rounded-none" />
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-1.5 w-full" />
    </div>
  );
}

export function TournamentGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className={CARD_ROW} role="status" aria-label="Loading tournaments">
      {Array.from({ length: count }, (_, i) => (
        <TournamentCardSkeleton key={i} />
      ))}
    </div>
  );
}
