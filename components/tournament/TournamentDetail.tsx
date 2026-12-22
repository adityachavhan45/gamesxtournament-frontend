"use client";

import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import { CalendarClock, ChevronLeft, Coins, Crosshair, ListOrdered, MapPin, Monitor, ScrollText, Trophy, Users } from "lucide-react";
import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { useLiveTournament } from "@/hooks/useLiveTournament";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/lib/auth";
import { cn, formatINR, formatIST, PLATFORM_LABEL, teamSizeLabel } from "@/lib/format";
import type { Tournament } from "@/lib/types";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Countdown } from "@/components/ui/Countdown";
import { EmptyState } from "@/components/ui/EmptyState";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { GameBadge, StatusBadge, TeamSizeBadge, useGameLabel } from "./GameBadge";
import { Photo } from "@/components/ui/Photo";
import { tournamentImage } from "@/lib/images";
import { JoinModal } from "./JoinModal";
import { PrizeTable } from "./PrizeTable";
import { RegisteredTeams } from "./RegisteredTeams";
import { RoomDetailsCard } from "./RoomDetailsCard";
import { leaderboardPath, tournamentPath } from "@/lib/paths";
import { prizeHeadline, prizeTypeLabel } from "@/lib/prizes";

export function TournamentDetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-8" role="status" aria-label="Loading tournament">
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="grid gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

interface DetailViewProps {
  tournament: Tournament;
  registered: boolean;
  /** An admin removed this player's team; they may join again while registrations are open. */
  removed?: boolean;
  onJoined: () => void;
}

function JoinAction({ tournament: t, registered, removed, onOpen }: { tournament: Tournament; registered: boolean; removed: boolean; onOpen: () => void }) {
  const { ready, user } = useAuth();
  if (registered) return <p className="rounded-lg bg-success/15 px-4 py-2.5 text-center text-sm font-semibold text-success">✓ You&apos;re registered</p>;
  if (t.status !== "upcoming") return <Button disabled fullWidth>Registrations closed</Button>;
  if (t.filledSlots >= t.slots) return <Button disabled fullWidth>Slots full</Button>;
  if (ready && !user)
    return (
      <LinkButton href={`/login?next=${encodeURIComponent(tournamentPath(t))}`} fullWidth size="lg">
        Login to join
      </LinkButton>
    );
  return (
    <>
      {removed && <p className="mb-2 text-center text-xs text-muted">The organiser removed your earlier entry. You can join again.</p>}
      <Button onClick={onOpen} fullWidth size="lg" disabled={!ready}>
        Join · {t.entryFee === 0 ? "FREE" : formatINR(t.entryFee)}
      </Button>
    </>
  );
}

export function TournamentDetailView({ tournament: t, registered, removed = false, onJoined }: DetailViewProps) {
  const [joinOpen, setJoinOpen] = useState(false);
  const [teamsKey, setTeamsKey] = useState(0);
  useResetOnHide(() => setJoinOpen(false));
  const { fullName, game } = useGameLabel(t.game);

  const left = Math.max(0, t.slots - t.filledSlots);
  const image = tournamentImage(t, game);

  const prize = prizeHeadline(t);
  const stats = [
    { icon: Trophy, label: prize.label, value: prize.value, extra: prize.extra, highlight: true },
    { icon: Coins, label: "Entry fee", value: t.entryFee === 0 ? "Free" : formatINR(t.entryFee) },
    { icon: Users, label: "Slots left", value: t.status === "upcoming" ? (left > 0 ? `${left} / ${t.slots}` : "Full") : `${t.filledSlots} / ${t.slots}` },
  ];

  const info = [
    { icon: Crosshair, label: "Game", value: fullName },
    { icon: Users, label: "Format", value: teamSizeLabel(t.teamSize) },
    { icon: Monitor, label: "Platform", value: game ? PLATFORM_LABEL[game.platform] : "-" },
    { icon: MapPin, label: "Map / Mode", value: t.map || "-" },
    { icon: CalendarClock, label: "Starts", value: formatIST(t.startTime) },
    { icon: Trophy, label: "Prize type", value: prizeTypeLabel(t) },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Link href="/tournaments" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ChevronLeft className="size-4" aria-hidden /> All tournaments
      </Link>

      <header className="relative isolate overflow-hidden rounded-2xl border border-border bg-surface">
        {/* blurred copy of the cover as a soft backdrop */}
        <div className="absolute inset-0 -z-10 scale-110 opacity-25 blur-2xl" aria-hidden>
          <Photo image={image} sizes="(min-width: 1024px) 26rem, 100vw" eager priority={false} decorative className="h-full w-full" />
        </div>
        <span className="absolute inset-0 -z-10 bg-linear-to-r from-surface via-surface/90 to-surface/60" aria-hidden />

        <div className="grid gap-6 p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] md:items-center lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-10 lg:p-8">
          {/* cover image: on top for phones, on the right from tablet up */}
          <div className="relative mx-auto w-full max-w-lg overflow-hidden rounded-xl border border-white/10 shadow-2xl shadow-black/50 md:order-last md:max-w-none">
            <Photo image={image} sizes="(min-width: 1024px) 26rem, 100vw" eager className="aspect-video w-full" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <GameBadge game={t.game} />
              <TeamSizeBadge size={t.teamSize} />
              <StatusBadge status={t.status} />
            </div>
            <h1 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight break-words sm:text-3xl lg:text-[2.1rem]">{t.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="flex items-center gap-1.5">
                <CalendarClock className="size-4" aria-hidden /> {formatIST(t.startTime)}
              </span>
              {t.map && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden /> {t.map}
                </span>
              )}
            </p>

            {t.status === "upcoming" && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">Starts in</p>
                <Countdown target={t.startTime} variant="blocks" className="max-w-sm gap-1.5 [&>div]:min-w-0 [&>div]:flex-1" />
              </div>
            )}

            <dl className="mt-5 grid max-w-lg grid-cols-3 gap-2">
              {stats.map(({ icon: Icon, label, value, extra, highlight }) => (
                <div key={label} className={cn("min-w-0 rounded-lg px-2.5 py-2 sm:px-3 sm:py-2.5", highlight ? "bg-primary/10 ring-1 ring-primary/25" : "bg-bg/50 ring-1 ring-border")}>
                  <dt className={cn("flex items-center gap-1 text-[11px] sm:text-xs", highlight ? "text-primary" : "text-muted")}>
                    <Icon className="size-3.5 shrink-0 max-[399px]:hidden" aria-hidden /> <span className="leading-tight">{label}</span>
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold tabular-nums sm:text-base">{value}</dd>
                  {extra && <dd className="text-[11px] font-medium tabular-nums text-primary sm:text-xs">{extra}</dd>}
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section aria-labelledby="t-details" className="rounded-xl border border-border bg-surface">
            <h2 id="t-details" className="border-b border-border px-4 py-3 font-display font-semibold sm:px-5">
              Match details
            </h2>
            <dl className="grid grid-cols-2 sm:grid-cols-3">
              {info.map(({ icon: Icon, label, value }) => (
                <div key={label} className="border-b border-border p-4 [&:nth-last-child(-n+2)]:border-b-0 sm:px-5 sm:[&:nth-last-child(-n+2)]:border-b sm:[&:nth-last-child(-n+3)]:border-b-0">
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <Icon className="size-3.5" aria-hidden /> {label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold break-words sm:text-[15px]">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Card>
            <CardHeader title={<span className="flex items-center gap-2"><Trophy className="size-5 text-gold" aria-hidden /> Prizes</span>} />
            <CardBody>
              <PrizeTable tournament={t} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={<span className="flex items-center gap-2"><ScrollText className="size-5 text-primary" aria-hidden /> Rules</span>} />
            <CardBody>
              {t.rules.length ? (
                <ol className="list-decimal space-y-2 pl-5 text-sm text-fg/90">
                  {t.rules.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ol>
              ) : (
                <EmptyState title="Rules will be published soon" />
              )}
              <p className="mt-4 text-xs text-muted">
                Also governed by our{" "}
                <Link href="/fair-play" className="text-primary underline">
                  Fair Play policy
                </Link>
                .
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title={<span className="flex items-center gap-2"><Users className="size-5 text-accent" aria-hidden /> Registered teams</span>}
              action={(t.status === "live" || t.status === "completed") && (
                <Link href={leaderboardPath(t)} className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                  <ListOrdered className="size-4" aria-hidden /> Leaderboard
                </Link>
              )}
            />
            <CardBody>
              <RegisteredTeams tournamentId={t.id} refreshKey={teamsKey + t.filledSlots} />
            </CardBody>
          </Card>
        </div>

        <aside className="order-first space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:order-none lg:sticky lg:top-20 lg:block lg:space-y-4 lg:self-start" aria-label="Registration">
          <div className="self-start rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-muted">Entry fee</p>
                <p className="font-display text-2xl font-semibold tabular-nums tracking-tight">{t.entryFee === 0 ? "Free" : formatINR(t.entryFee)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted">{prize.label}</p>
                <p className="font-display text-lg font-semibold tabular-nums text-primary">{prize.value}</p>
                {prize.extra && <p className="text-xs font-medium tabular-nums text-primary">{prize.extra}</p>}
              </div>
            </div>
            <div className="mt-4">
              <Progress value={t.filledSlots} max={t.slots} label={`${t.filledSlots} of ${t.slots} slots filled`} />
              <div className="mt-1.5 flex justify-between text-xs text-muted">
                <span className="tabular-nums">
                  {t.filledSlots}/{t.slots} filled
                </span>
                {t.status === "upcoming" && <span className={cn("tabular-nums", left > 0 && left <= 5 && "font-medium text-warning")}>{left > 0 ? `${left} slots left` : "Full"}</span>}
              </div>
            </div>
            <div className="mt-4">
              <JoinAction tournament={t} registered={registered} removed={removed} onOpen={() => setJoinOpen(true)} />
            </div>
          </div>
          <RoomDetailsCard tournament={t} registered={registered} />
        </aside>
      </div>

      <JoinModal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        tournament={t}
        onJoined={() => {
          setTeamsKey((k) => k + 1);
          onJoined();
        }}
      />
    </div>
  );
}

/** `initial`: the tournament fetched on the server, so the first HTML already has the real content (SEO); live polling takes over on the client. */
export function TournamentDetail({ params, initial }: { params: Promise<{ id: string }>; initial?: Tournament | null }) {
  const { id } = use(params);
  const { user } = useAuth();
  const toast = useToast();
  const polled = useLiveTournament(id);
  const live = { ...polled, tournament: polled.loading ? (initial ?? null) : polled.tournament };
  // The URL holds the slug; registrations are keyed by the tournament's id.
  const tid = live.tournament?.id ?? "";
  // Logged-out visitors have no registration: skip the call (it would only return 401).
  const reg = useApi(() => (tid && user ? tournamentsApi.myRegistration(tid) : Promise.resolve(null)), `${tid}:${user?.id ?? "anon"}`);

  // Room details come only with my registration (15 min before start): re-check while waiting for them.
  const registered = reg.data?.registration.paymentStatus === "paid";
  const hasRoom = !!reg.data?.room;
  const ended = live.tournament?.status === "completed" || live.tournament?.status === "cancelled";
  const { refetch } = reg;
  useEffect(() => {
    if (!registered || hasRoom || ended) return;
    const t = setInterval(refetch, 20_000);
    return () => clearInterval(t);
  }, [registered, hasRoom, ended, refetch]);
  const hadRoom = useRef<boolean | null>(null);
  useEffect(() => {
    if (reg.data === undefined) return;
    if (hadRoom.current === false && hasRoom) toast.success("Room details released!", "Room ID and password are now available. Join the lobby.");
    hadRoom.current = hasRoom;
  }, [reg.data, hasRoom, toast]);

  if (live.loading && !initial) return <TournamentDetailSkeleton />;
  if (!live.tournament) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <EmptyState title="Tournament not found" description="It may have been removed." action={<LinkButton href="/tournaments">Browse tournaments</LinkButton>} />
      </div>
    );
  }
  return (
    <TournamentDetailView
      tournament={reg.data?.room ? { ...live.tournament, ...reg.data.room } : live.tournament}
      registered={registered}
      removed={!!reg.data?.registration.removedAt}
      onJoined={() => {
        live.refresh();
        reg.refetch();
      }}
    />
  );
}
