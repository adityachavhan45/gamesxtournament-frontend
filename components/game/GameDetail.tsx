"use client";

import Link from "next/link";
import { use } from "react";
import { BookOpen, ChevronLeft, Clock, Fingerprint, Gamepad2, MapPin, Monitor, Swords, Users } from "lucide-react";
import { gamesApi, tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, gameLiveFilters, gameUpcomingFilters } from "@/lib/api/cacheKeys";
import { CARD_ROW, PLATFORM_LABEL, teamSizeLabel } from "@/lib/format";
import { gameImage } from "@/lib/images";
import { cleanRichText, readingMinutes } from "@/lib/richText";
import type { Game } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Photo } from "@/components/ui/Photo";
import { Skeleton } from "@/components/ui/Skeleton";
import { TournamentCard, TournamentGridSkeleton } from "@/components/tournament/TournamentCard";

export function GameDetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-8" role="status" aria-label="Loading game">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <Skeleton className="aspect-[16/10] w-full rounded-2xl md:order-last" />
        <div className="space-y-3">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-12 w-48" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

function Fact({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-2 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:gap-3 sm:p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted">{label}</p>
        <div className="mt-0.5 text-sm font-semibold sm:text-base">{children}</div>
      </div>
    </div>
  );
}

function UpcomingForGame({ game }: { game: Game }) {
  const { data, initialLoading } = useApi(() => tournamentsApi.list(gameUpcomingFilters(game.id)), `game-upcoming:${game.id}`, { cacheKey: cacheKeys.tournaments(gameUpcomingFilters(game.id)) });
  const live = useApi(() => tournamentsApi.list(gameLiveFilters(game.id)), `game-live:${game.id}`, { cacheKey: cacheKeys.tournaments(gameLiveFilters(game.id)) });
  const items = [...(live.data ?? []), ...(data ?? [])].slice(0, 6);

  return (
    <section aria-labelledby="game-tournaments" className="mt-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 id="game-tournaments" className="font-display text-2xl font-semibold tracking-tight">
          {game.shortName} tournaments
        </h2>
        <Link href={`/tournaments?game=${game.id}`} className="text-sm font-medium text-primary hover:underline">
          See all {game.shortName} tournaments
        </Link>
      </div>
      {initialLoading || live.initialLoading ? (
        <TournamentGridSkeleton count={3} />
      ) : items.length ? (
        <ul className={CARD_ROW}>
          {items.map((t) => (
            <li key={t.id}>
              <TournamentCard tournament={t} className="h-full" />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={<Swords className="size-6" />} title="No open tournaments right now" description={`New ${game.shortName} tournaments are added regularly. Check back soon.`} />
      )}
    </section>
  );
}

/** `initial`: the game fetched on the server, so the first HTML already has the real content (SEO); the client refreshes it. */
export function GameDetail({ params, initial }: { params: Promise<{ id: string }>; initial?: Game | null }) {
  const { id } = use(params);
  const api = useApi(() => gamesApi.getById(id), `game:${id}`, { cacheKey: cacheKeys.game(id) });
  const { error, refetch } = api;
  const game = api.data !== undefined ? api.data : (initial ?? undefined);

  if (api.initialLoading && !initial) return <GameDetailSkeleton />;
  if (error && game === undefined) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <EmptyState icon={<Gamepad2 className="size-6" />} title="Couldn't load this game" description="Please check your connection and try again." action={<Button onClick={refetch}>Try again</Button>} />
      </div>
    );
  }
  if (!game || !game.active) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <EmptyState icon={<Gamepad2 className="size-6" />} title="Game not found" description="It may have been removed." action={<LinkButton href="/games">Browse games</LinkButton>} />
      </div>
    );
  }

  const image = gameImage(game);
  const html = game.description ? cleanRichText(game.description) : "";
  const modes = game.teamSizes.map(teamSizeLabel).join(", ");

  return (
    <div className="pb-6">
      {/* Hero: blurred cover behind, the featured image shown in full on the side (on top on phones). */}
      <section className="relative isolate overflow-hidden border-b border-border">
        <Photo image={image} sizes="(min-width: 1152px) 36rem, (min-width: 768px) 50vw, 100vw" eager priority={false} decorative className="absolute inset-0 -z-20 bg-bg" imgClassName="scale-110 opacity-30 blur-2xl" />
        <span className="absolute inset-0 -z-10 bg-linear-to-b from-bg/40 via-bg/80 to-bg" aria-hidden />

        <div className="mx-auto max-w-6xl px-4 pt-4 pb-8 sm:pt-6 sm:pb-12">
          <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-1">
              <li>
                <Link href="/games" className="inline-flex items-center gap-1 hover:text-fg">
                  <ChevronLeft className="size-4" aria-hidden /> All games
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="truncate text-fg">
                {game.name}
              </li>
            </ol>
          </nav>

          <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-10">
            <figure className="md:order-last">
              <Photo
                image={image}
                sizes="(min-width: 1152px) 36rem, (min-width: 768px) 50vw, 100vw"
                eager
                className="aspect-[16/10] w-full rounded-2xl border border-border shadow-2xl shadow-black/50"
              />
            </figure>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={game.tone}>{game.shortName}</Badge>
                <span className="inline-flex items-center gap-1 rounded-md border border-border bg-surface/70 px-2 py-0.5 text-xs font-medium text-muted">
                  <Monitor className="size-3.5" aria-hidden /> {PLATFORM_LABEL[game.platform]}
                </span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">{game.name}</h1>
              <p className="mt-3 max-w-prose text-base text-muted sm:text-lg">
                Join {game.shortName} tournaments on GamesX: {modes.toLowerCase()} matches, custom rooms and real prizes.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <LinkButton href={`/tournaments?game=${game.id}`} size="lg" className="w-full sm:w-auto">
                  <Swords className="size-4" aria-hidden /> Find a tournament
                </LinkButton>
                {html && (
                  <LinkButton href="#about-game" variant="outline" size="lg" className="w-full sm:w-auto">
                    <BookOpen className="size-4" aria-hidden /> Read the guide
                  </LinkButton>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <div className="-mt-px grid grid-cols-2 gap-2.5 pt-6 sm:gap-3 lg:grid-cols-4">
          <Fact icon={<Monitor className="size-4" />} label="Platform">
            {PLATFORM_LABEL[game.platform]}
          </Fact>
          <Fact icon={<Users className="size-4" />} label="Team sizes">
            {modes}
          </Fact>
          <Fact icon={<Fingerprint className="size-4" />} label="Player ID you'll need">
            <span className="break-words">{game.uidLabel}</span>
            {game.uidPlaceholder && <span className="block text-xs font-normal text-muted">e.g. {game.uidPlaceholder}</span>}
          </Fact>
          <Fact icon={<MapPin className="size-4" />} label="Maps & modes">
            {game.maps.length} available
          </Fact>
        </div>

        <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <article id="about-game" aria-labelledby="about-game-title" className="min-w-0 scroll-mt-24 rounded-2xl border border-border bg-surface">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-8 sm:py-5">
              <h2 id="about-game-title" className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                About {game.name}
              </h2>
              {html && (
                <span className="inline-flex items-center gap-1 text-xs text-muted">
                  <Clock className="size-3.5" aria-hidden /> {readingMinutes(html)} min read
                </span>
              )}
            </header>
            <div className="px-4 py-5 sm:px-8 sm:py-7">
              {html ? (
                // Cleaned on the server when saved (allow-list of the editor's own tags only).
                <div className="rich-text" dangerouslySetInnerHTML={{ __html: html }} />
              ) : (
                <p className="text-sm text-muted">No description yet.</p>
              )}
            </div>
          </article>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <Card>
              <CardHeader title="Maps & modes" />
              <CardBody>
                <ul className="flex flex-wrap gap-2">
                  {game.maps.map((m) => (
                    <li key={m} className="flex items-center gap-1 rounded-md border border-border bg-surface-2 px-2.5 py-1 text-sm">
                      <MapPin className="size-3.5 text-primary" aria-hidden /> {m}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
            <Card className="relative overflow-hidden">
              <CardBody className="space-y-3 p-5">
                <p className="font-display text-lg font-semibold tracking-tight">Ready to drop in?</p>
                <p className="text-sm text-muted">
                  Keep your {game.uidLabel} handy. You&apos;ll need it to register for any {game.shortName} tournament.
                </p>
                <LinkButton href={`/tournaments?game=${game.id}`} fullWidth>
                  <Swords className="size-4" aria-hidden /> Browse tournaments
                </LinkButton>
              </CardBody>
            </Card>
          </aside>
        </div>

        <UpcomingForGame game={game} />
      </div>
    </div>
  );
}
