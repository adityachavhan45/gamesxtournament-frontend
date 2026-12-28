"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, Gamepad2, Ticket, Trophy, Users } from "lucide-react";
import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, UPCOMING_FILTERS } from "@/lib/api/cacheKeys";
import { useGames } from "@/hooks/useGames";
import { formatINR, formatIST, teamSizeLabel } from "@/lib/format";
import { LinkButton } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { IMAGES, tournamentImage } from "@/lib/images";
import { Countdown } from "@/components/ui/Countdown";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGameLabel } from "@/components/tournament/GameBadge";
import { tournamentPath } from "@/lib/paths";
import { prizeHeadline } from "@/lib/prizes";
import type { Tournament } from "@/lib/types";

function NextUpCard({ t }: { t: Tournament }) {
  const { name, game } = useGameLabel(t.game);
  const left = Math.max(0, t.slots - t.filledSlots);
  const prize = prizeHeadline(t);

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      {/* soft glow so the card lifts off the background */}
      <div className="absolute -inset-3 -z-10 rounded-[2rem] bg-primary/10 blur-2xl" aria-hidden />

      <article className="overflow-hidden rounded-2xl border border-border bg-surface/95 shadow-2xl shadow-black/60 backdrop-blur-md">
        {/* cover */}
        <div className="relative h-28 sm:h-32">
          <Photo image={tournamentImage(t, game)} sizes="(min-width: 1024px) 28rem, 100vw" eager decorative className="h-full w-full" imgClassName="opacity-80" />
          <div className="absolute inset-0 bg-linear-to-t from-surface via-surface/40 to-transparent" aria-hidden />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
            <span className="rounded-full bg-bg/70 px-2.5 py-1 text-xs font-medium text-fg ring-1 ring-white/10 backdrop-blur">Next tournament</span>
            <span className="flex items-center gap-1.5 rounded-full bg-bg/70 px-2.5 py-1 text-xs font-medium text-success ring-1 ring-white/10 backdrop-blur">
              <span className="size-1.5 animate-live-pulse rounded-full bg-success" aria-hidden />
              Registrations open
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-1.5 px-5 pb-3 text-xs">
            {[name, teamSizeLabel(t.teamSize), t.map].filter(Boolean).map((x) => (
              <span key={x} className="rounded-md bg-bg/70 px-2 py-0.5 font-medium text-fg/90 ring-1 ring-white/10 backdrop-blur">
                {x}
              </span>
            ))}
          </div>
        </div>

        <div className="p-4 pt-2 sm:p-5 sm:pt-2">
          <h2 className="line-clamp-2 font-display text-lg font-semibold leading-snug tracking-tight" title={t.title}>
            <Link href={tournamentPath(t)} className="transition-colors hover:text-primary">
              {t.title}
            </Link>
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted sm:text-sm">
            <CalendarDays className="size-3.5" aria-hidden />
            {formatIST(t.startTime)}
          </p>

          <div className="mt-4">
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted">Starts in</p>
            <Countdown target={t.startTime} variant="blocks" className="gap-1.5 [&>div]:min-w-0 [&>div]:flex-1 [&>div]:py-1 [&_span:first-child]:text-xl" />
          </div>

          <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
            <div className="rounded-lg bg-primary/10 px-2.5 py-2 ring-1 ring-primary/20">
              <dt className="flex items-center gap-1 text-xs text-primary/90">
                <Trophy className="size-3.5" aria-hidden /> {prize.label === "Prize pool" ? <>Prize<span className="hidden min-[400px]:inline"> pool</span></> : prize.label}
              </dt>
              <dd className="mt-0.5 text-[15px] font-semibold tabular-nums text-fg">{prize.value}</dd>
              {prize.extra && <dd className="text-[11px] font-medium tabular-nums text-primary">{prize.extra}</dd>}
            </div>
            <div className="rounded-lg bg-surface-2 px-2.5 py-2">
              <dt className="text-xs text-muted">Entry</dt>
              <dd className="mt-0.5 text-[15px] font-semibold tabular-nums">{t.entryFee ? formatINR(t.entryFee) : "Free"}</dd>
            </div>
            <div className="rounded-lg bg-surface-2 px-2.5 py-2">
              <dt className="flex items-center gap-1 text-xs text-muted">
                <Users className="size-3.5" aria-hidden /> Slots
              </dt>
              <dd className="mt-0.5 text-[15px] font-semibold tabular-nums">{t.slots}</dd>
            </div>
          </dl>

          <div className="mt-3">
            <Progress value={t.filledSlots} max={t.slots} label={`${t.filledSlots} of ${t.slots} slots filled`} />
            <div className="mt-1.5 flex justify-between text-xs text-muted">
              <span>
                {t.filledSlots}/{t.slots} filled
              </span>
              <span className={left > 0 && left <= 5 ? "font-medium text-warning" : undefined}>{left > 0 ? `${left} slots left` : "Full"}</span>
            </div>
          </div>

          <LinkButton href={tournamentPath(t)} fullWidth className="mt-4">
            View tournament <ArrowRight className="size-4" aria-hidden />
          </LinkButton>
        </div>
      </article>
    </div>
  );
}

/** Built from the live game list, so it never claims a game we don't run. */
function GamesPill() {
  const { activeGames } = useGames();
  if (!activeGames.length) return <div className="h-7" aria-hidden />;
  const names = activeGames.slice(0, 3).map((g) => g.shortName);
  const more = activeGames.length - names.length;
  return (
    <Link
      href="/games"
      className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 py-1 pl-1 pr-3 text-xs text-muted backdrop-blur transition-colors hover:border-muted/40 hover:text-fg"
    >
      <span className="flex items-center gap-1.5 rounded-full bg-primary/15 px-2 py-0.5 font-medium text-primary">
        <span className="size-1.5 rounded-full bg-primary" aria-hidden />
        Open
      </span>
      {names.join(", ")}
      {more > 0 ? ` +${more} more` : ""}
      <ArrowRight className="size-3" aria-hidden />
    </Link>
  );
}

/** Small facts pulled from real data (no marketing claims). */
function QuickFacts({ upcoming }: { upcoming: Tournament[] }) {
  const { activeGames } = useGames();
  if (!upcoming.length) return null;
  const minEntry = Math.min(...upcoming.map((t) => t.entryFee));
  const facts = [
    { icon: CalendarDays, value: String(upcoming.length), label: "Upcoming" },
    activeGames.length > 0 && { icon: Gamepad2, value: String(activeGames.length), label: activeGames.length === 1 ? "Game" : "Games" },
    { icon: Ticket, value: minEntry > 0 ? formatINR(minEntry) : "Free", label: minEntry > 0 ? "Entry from" : "Entry" },
  ].filter((f): f is { icon: typeof CalendarDays; value: string; label: string } => Boolean(f));

  return (
    <ul
      aria-label="Tournament overview"
      className="mt-8 grid max-w-md divide-x divide-border overflow-hidden rounded-xl border border-border bg-surface/70 backdrop-blur"
      style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}
    >
      {facts.map(({ icon: Icon, value, label }) => (
        <li key={label} className="flex flex-col gap-1 px-3 py-3 sm:flex-row sm:items-center sm:gap-3 sm:px-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary" aria-hidden>
            <Icon className="size-4" />
          </span>
          <span className="flex min-w-0 flex-col-reverse">
            <span className="truncate text-xs text-muted">{label}</span>
            <span className="font-display text-lg font-semibold leading-tight tabular-nums tracking-tight">{value}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Hero() {
  const { data, initialLoading } = useApi(() => tournamentsApi.list(UPCOMING_FILTERS), "hero-next", { cacheKey: cacheKeys.tournaments(UPCOMING_FILTERS) });
  const upcoming = data ?? [];
  const next = upcoming[0];

  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <Photo image={IMAGES.heroHome} sizes="100vw" eager decorative className="absolute inset-0 -z-10" imgClassName="opacity-70" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-bg via-bg/85 to-bg/40" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-bg via-transparent to-bg/60" aria-hidden />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-14 lg:py-16">
        <div>
          <GamesPill />
          <h1 className="mt-5 max-w-xl font-display text-[1.75rem] font-bold leading-[1.15] tracking-tight min-[380px]:text-3xl sm:text-4xl lg:text-[2.75rem]">
            Daily <span className="whitespace-nowrap">custom-room</span> <span className="text-primary">tournaments</span> for mobile and PC players.
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-fg/75 sm:text-base">
            Register your team, get the room ID shortly before the match, and check the points table once it ends. Entry fee, prize split and rules are listed on every tournament page.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 min-[420px]:flex-row">
            <LinkButton href="/tournaments">
              Browse tournaments <ArrowRight className="size-4" aria-hidden />
            </LinkButton>
            <LinkButton href="/register" variant="outline" className="bg-bg/40 backdrop-blur">
              Create free account
            </LinkButton>
          </div>
          {initialLoading ? <Skeleton className="mt-8 h-16 w-full max-w-md rounded-xl" /> : <QuickFacts upcoming={upcoming} />}
        </div>

        {initialLoading ? <Skeleton className="mx-auto h-[28rem] w-full max-w-md rounded-2xl lg:max-w-none" /> : next ? <NextUpCard t={next} /> : null}
      </div>
    </section>
  );
}
