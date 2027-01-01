"use client";

import Link from "next/link";
import { use, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ExternalLink, KeyRound, Pencil, Trophy, UserMinus, Users, Wallet } from "lucide-react";
import type { AdminRegistrationRow, PrizePayoutReport } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { formatINR, formatIST, teamSizeLabel } from "@/lib/format";
import type { Result, Tournament } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton, SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { StatusBadge, useGameLabel } from "@/components/tournament/GameBadge";
import { useAdminChannel } from "./AdminChannel";
import { AdminPageHeader } from "./AdminShell";
import { ConfirmDialog } from "./ConfirmDialog";
import { leaderboardPath, tournamentPath } from "@/lib/paths";
import { killPrizeFor, prizeHeadline, prizeTypeLabel } from "@/lib/prizes";
import { useSlugUrl } from "@/hooks/useSlugUrl";

/* ---------- Publish room ---------- */

const roomSchema = z.object({
  roomId: z.string().trim().regex(/^\d{5,12}$/, "Room ID must be 5–12 digits"),
  roomPass: z.string().trim().min(3, "Password must be at least 3 characters").max(20, "Password is too long"),
});
type RoomValues = z.infer<typeof roomSchema>;

function PublishRoomForm({ tournament, onSaved }: { tournament: Tournament; onSaved: () => void }) {
  const toast = useToast();
  const { api } = useAdminChannel();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RoomValues>({ resolver: zodResolver(roomSchema), defaultValues: { roomId: tournament.roomId ?? "", roomPass: tournament.roomPass ?? "" } });

  async function onSubmit(v: RoomValues) {
    try {
      await api.publishRoom(tournament.id, v.roomId, v.roomPass);
      toast.success("Room details published", "Registered teams can see them 15 minutes before start.");
      onSaved();
    } catch (e) {
      toast.error("Couldn't publish room", e instanceof Error ? e.message : undefined);
    }
  }

  const disabled = tournament.status === "cancelled" || tournament.status === "completed";
  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="Room ID" inputMode="numeric" autoComplete="off" required disabled={disabled} error={errors.roomId?.message} {...register("roomId")} />
        <Input label="Room password" autoComplete="off" required disabled={disabled} error={errors.roomPass?.message} {...register("roomPass")} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">{tournament.roomId ? "Currently published. Saving will update it." : "Not published yet."}</p>
        <Button type="submit" loading={isSubmitting} disabled={disabled}>
          {tournament.roomId ? "Update room" : "Publish room"}
        </Button>
      </div>
    </form>
  );
}

/* ---------- Results entry ---------- */

const resultsSchema = z
  .object({
    rows: z.array(
      z.object({
        teamName: z.string(),
        // Blank = not ranked: a team only gets a rank when the admin enters one.
        rank: z.number().int("Whole number").min(1, "≥ 1").optional(),
        kills: z.number({ message: "Required" }).int("Whole number").min(0, "≥ 0"),
        placementPoints: z.number({ message: "Required" }).min(0, "≥ 0"),
        prize: z.number({ message: "Required" }).min(0, "≥ 0"),
      }),
    ),
  })
  .superRefine((v, ctx) => {
    const seen = new Set<number>();
    v.rows.forEach((r, i) => {
      if (r.rank === undefined) return;
      if (seen.has(r.rank)) ctx.addIssue({ code: "custom", message: "Duplicate rank", path: ["rows", i, "rank"] });
      seen.add(r.rank);
    });
  });
type ResultsValues = z.infer<typeof resultsSchema>;

/** `prize` in the form is the survival prize; the kill prize is worked out from the kills. */
function initialRows(regs: AdminRegistrationRow[], results: Result[], survivalBased: boolean): ResultsValues["rows"] {
  // Kill based only: ranks come from kills on the server and can be shared, so the hidden rank is just the row number.
  if (results.length)
    return results.map((r, i) => ({ teamName: r.teamName, rank: survivalBased ? r.rank || undefined : i + 1, kills: r.kills, placementPoints: r.placementPoints, prize: survivalBased ? r.prize - r.killPrize : 0 }));
  return regs
    .filter((r) => r.paymentStatus === "paid")
    .map((r, i) => ({ teamName: r.teamName, rank: survivalBased ? undefined : i + 1, kills: 0, placementPoints: 0, prize: 0 }));
}

function ResultsEntry({ tournament, regs, results, onSaved }: { tournament: Tournament; regs: AdminRegistrationRow[]; results: Result[]; onSaved: () => void }) {
  const toast = useToast();
  const { api } = useAdminChannel();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResultsValues>({ resolver: zodResolver(resultsSchema), defaultValues: { rows: initialRows(regs, results, tournament.survivalBased) } });
  const rows = useWatch({ control, name: "rows" });

  if (!rows?.length) return <EmptyState icon={<Users className="size-6" />} title="No paid registrations" description="Results can be entered once teams have registered." />;

  async function onSubmit(v: ResultsValues) {
    try {
      await api.saveResults(
        tournament.id,
        v.rows.map((r) => ({ ...r, rank: r.rank ?? 0 })),
      );
      toast.success("Results saved", "Leaderboard updated and tournament marked completed.");
      onSaved();
    } catch (e) {
      toast.error("Couldn't save results", e instanceof Error ? e.message : undefined);
    }
  }

  const n = { valueAsNumber: true } as const;
  const { survivalBased, killBased, perKillPrize } = tournament;
  const survivalTotal = rows.reduce((s, r) => s + (Number(r.prize) || 0), 0);
  const killTotal = rows.reduce((s, r) => s + killPrizeFor(tournament, r.kills, r.prize), 0);
  const regByTeam = new Map(regs.map((r) => [r.teamName, r]));
  const labels = ["Player", "In-game name / Game ID", ...(survivalBased ? ["Rank"] : []), "Kills", ...(survivalBased ? ["Placement", "Total", killBased ? "Survival (₹)" : "Prize (₹)"] : []), ...(killBased ? ["Kill prize"] : [])];
  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <p className="text-xs text-muted">
        {!survivalBased
          ? `Enter kills only. Each team gets ${formatINR(perKillPrize)} per kill, and ranks are set by kills when you save.`
          : killBased
            ? `Enter the survival prize for the winners only. Every team with a survival prize of 0 gets ${formatINR(perKillPrize)} per kill automatically. Kills don't change points.`
            : "Only teams you give a rank to are ranked; leave Rank blank for the rest. Total = placement points. Kills are recorded for the leaderboard only and don't change points or prizes."}
      </p>
      <Table caption="Results entry" labels={labels}>
        <THead>
          <tr>
            <TH>Player</TH>
            <TH>In-game name / Game ID</TH>
            {survivalBased && <TH className="w-24">Rank</TH>}
            <TH className="w-24">Kills</TH>
            {survivalBased && (
              <>
                <TH className={killBased ? "w-24" : "w-28"}>Placement</TH>
                <TH className="w-20 text-right">Total</TH>
                <TH className="w-32">{killBased ? "Survival (₹)" : "Prize (₹)"}</TH>
              </>
            )}
            {killBased && <TH className="w-20 text-right">Kill prize</TH>}
          </tr>
        </THead>
        <TBody>
          {rows.map((r: ResultsValues["rows"][number], i: number) => {
            const total = Number(r.placementPoints) || 0;
            const e = errors.rows?.[i];
            const reg = regByTeam.get(r.teamName);
            return (
              <TR key={r.teamName}>
                <TD className="font-medium">
                  <div>
                    {reg?.userName ?? r.teamName}
                    {reg && <div className="text-xs font-normal text-muted">Team: {r.teamName}</div>}
                  </div>
                </TD>
                <TD>
                  <div className="space-y-1">
                    {reg
                      ? reg.players.map((p) => (
                          <div key={p.uid}>
                            {p.ign} <span className="select-all font-mono text-xs text-muted">{p.uid}</span>
                          </div>
                        ))
                      : "-"}
                  </div>
                </TD>
                {survivalBased && (
                  <TD>
                    <Input aria-label={`Rank for ${r.teamName}`} type="number" min={1} placeholder="-" className="h-9" containerClassName="w-32 md:w-auto" error={e?.rank?.message} {...register(`rows.${i}.rank` as const, { setValueAs: (x) => (x === "" || x == null ? undefined : Number(x)) })} />
                  </TD>
                )}
                <TD>
                  <Input aria-label={`Kills for ${r.teamName}`} type="number" min={0} className="h-9" containerClassName="w-32 md:w-auto" error={e?.kills?.message} {...register(`rows.${i}.kills` as const, n)} />
                </TD>
                {survivalBased && (
                  <TD>
                    <Input aria-label={`Placement points for ${r.teamName}`} type="number" min={0} className="h-9" containerClassName="w-32 md:w-auto" error={e?.placementPoints?.message} {...register(`rows.${i}.placementPoints` as const, n)} />
                  </TD>
                )}
                {survivalBased && (
                  <TD className="text-right font-display text-lg font-semibold tabular-nums" aria-live="polite">
                    {total}
                  </TD>
                )}
                {survivalBased && (
                  <TD>
                    <Input aria-label={`Prize for ${r.teamName}`} type="number" min={0} className="h-9" containerClassName="w-32 md:w-auto" error={e?.prize?.message} {...register(`rows.${i}.prize` as const, n)} />
                  </TD>
                )}
                {killBased && (
                  <TD className="text-right font-semibold tabular-nums text-gold" aria-live="polite">
                    {formatINR(killPrizeFor(tournament, r.kills, r.prize))}
                  </TD>
                )}
              </TR>
            );
          })}
        </TBody>
      </Table>
      <div className="flex flex-wrap items-center justify-end gap-3">
        {killBased && (
          <p className="text-sm text-muted">
            {survivalBased && <>Survival {formatINR(survivalTotal)} + </>}Kills {formatINR(killTotal)} = <span className="font-semibold text-fg">{formatINR(survivalTotal + killTotal)}</span>
          </p>
        )}
        <Button type="submit" loading={isSubmitting} disabled={tournament.status === "cancelled"}>
          Save results
        </Button>
      </div>
    </form>
  );
}

/* ---------- Prize payout ---------- */

/** Credits each result's prize to the matching team's wallet. Safe to press again (each team is paid once). */
function PayPrizes({ tournament, results }: { tournament: Tournament; results: Result[] }) {
  const toast = useToast();
  const { api, isApp } = useAdminChannel();
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<PrizePayoutReport | null>(null);
  const total = results.reduce((s, r) => s + r.prize, 0);
  if (tournament.status !== "completed" || total === 0) return null;

  async function pay() {
    setBusy(true);
    try {
      const r = await api.payPrizes(tournament.id);
      setReport(r);
      const sum = r.paid.reduce((s, x) => s + x.amount, 0);
      if (r.paid.length) toast.success("Prizes paid", `${formatINR(sum)} credited to ${r.paid.length} team wallet(s).`);
      else toast.info("Nothing new to pay", "All matched teams were already paid.");
    } catch (e) {
      toast.error("Couldn't pay prizes", e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-2 rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          Total prizes: <span className="font-semibold">{formatINR(total)}</span>
          <span className="block text-xs text-muted">Adds each team&apos;s prize to the wallet of the player who registered it. Teams already paid are skipped.</span>
        </p>
        <Button icon={<Wallet className="size-4" />} loading={busy} onClick={pay}>
          Pay prizes to wallets
        </Button>
      </div>
      {report && (
        <ul className="space-y-1 text-xs">
          {report.paid.map((x) => (
            <li key={`p${x.teamName}`} className="text-success">Paid {formatINR(x.amount)} → {x.teamName}</li>
          ))}
          {report.alreadyPaid.map((x) => (
            <li key={`a${x.teamName}`} className="text-muted">Already paid {formatINR(x.amount)} → {x.teamName}</li>
          ))}
          {report.unmatched.map((n) => (
            <li key={`u${n}`} className="text-warning">No registered team named “{n}”. Pay manually from {isApp ? "Players" : "Users"} → Funds.</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Remove a player ---------- */

function RemovePlayerDialog({ tournament, reg, onClose, onRemoved }: { tournament: Tournament; reg: AdminRegistrationRow; onClose: () => void; onRemoved: () => void }) {
  const toast = useToast();
  const { api } = useAdminChannel();
  const fee = reg.entryFee ?? 0;
  const [reason, setReason] = useState("");

  async function remove() {
    try {
      const { refunded } = await api.removeRegistration(tournament.id, reg.id, { reason: reason.trim() });
      toast.success("Player removed", refunded ? `${formatINR(refunded)} refunded to ${reg.userName}'s wallet.` : `${reg.teamName} is out and the slot is free.`);
    } catch (e) {
      toast.error("Couldn't remove player", e instanceof Error ? e.message : undefined);
    }
    onRemoved();
  }

  return (
    <ConfirmDialog
      open
      title="Remove player?"
      confirmLabel="Remove"
      onClose={onClose}
      onConfirm={remove}
      description={
        <div className="space-y-4">
          <p>
            <span className="font-semibold text-fg">{reg.teamName}</span> ({reg.userName}) will be removed from this tournament and the slot will open up. {fee > 0 && <>The entry fee of <span className="font-semibold text-fg">{formatINR(fee)}</span> goes back to their wallet. </>}They can join again while registrations are open.
          </p>
          <Input label="Reason (optional)" hint="The player will see this." maxLength={200} autoComplete="off" value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
      }
    />
  );
}

/* ---------- Page ---------- */

export function ManageTournament({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { api, base, isApp, tournamentPath: managePath } = useAdminChannel();
  const t = useApi(() => api.getTournament(id), `t:${id}`);
  const regs = useApi(() => api.tournamentRegistrations(id), `regs:${id}`);
  const results = useApi(() => api.getResults(id), `res:${id}`);
  useSlugUrl(t.data ? managePath(t.data) : undefined);
  const [removing, setRemoving] = useState<AdminRegistrationRow | null>(null);
  useResetOnHide(() => setRemoving(null));
  const { fullName: gameName } = useGameLabel(t.data?.game ?? "");

  if (t.initialLoading) return <ManageTournamentSkeleton />;
  if (!t.data) return <EmptyState title="Tournament not found" action={<LinkButton href={`${base}/tournaments`}>Back to tournaments</LinkButton>} />;
  const tournament = t.data;
  const prize = prizeHeadline(tournament);
  const activeCount = regs.data?.length;
  const canRemove = tournament.status === "upcoming" || tournament.status === "live";

  return (
    <>
      <AdminPageHeader
        title={tournament.title}
        description={`${gameName} · ${teamSizeLabel(tournament.teamSize)} · ${tournament.map} · ${formatIST(tournament.startTime)}`}
        action={
          <div className="flex gap-2">
            {!isApp && (
              <LinkButton href={tournamentPath(tournament)} variant="ghost" size="sm" target="_blank">
                <ExternalLink className="size-4" aria-hidden /> View
              </LinkButton>
            )}
            <LinkButton href={`${managePath(tournament)}/edit`} variant="outline" size="sm">
              <Pencil className="size-4" aria-hidden /> Edit
            </LinkButton>
          </div>
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
        <StatusBadge status={tournament.status} />
        <span className="text-muted">
          {tournament.filledSlots}/{tournament.slots} slots · Entry {tournament.entryFee ? formatINR(tournament.entryFee) : "Free"} · {prize.label} {prize.value} {prize.extra} · {prizeTypeLabel(tournament)}
        </span>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader title={<span className="flex items-center gap-2"><KeyRound className="size-5 text-primary" aria-hidden /> Room details</span>} />
          <CardBody>
            <PublishRoomForm key={`${tournament.roomId}`} tournament={tournament} onSaved={t.refetch} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={<span className="flex items-center gap-2"><Users className="size-5 text-accent" aria-hidden /> Registrations ({activeCount ?? "…"})</span>} />
          <CardBody>
            {regs.initialLoading ? (
              <SkeletonList count={4} className="space-y-2" itemClassName="h-10" />
            ) : !regs.data?.length ? (
              <EmptyState title="No registrations yet" />
            ) : (
              <Table caption="Registrations" labels={["Team", "Players (IGN / UID)", "User", "Payment", "Registered", ...(canRemove ? ["Action"] : [])]}>
                <THead>
                  <tr>
                    <TH>Team</TH>
                    <TH>Players (IGN / UID)</TH>
                    <TH>User</TH>
                    <TH>Payment</TH>
                    <TH>Registered</TH>
                    {canRemove && <TH>Action</TH>}
                  </tr>
                </THead>
                <TBody>
                  {regs.data.map((r) => (
                    <TR key={r.id}>
                      <TD className="font-medium">{r.teamName}</TD>
                      <TD className="text-xs">
                        {r.players.map((p) => (
                          <div key={p.uid}>
                            {p.ign} <span className="text-muted">/ {p.uid}</span>
                          </div>
                        ))}
                      </TD>
                      <TD>
                        {r.userName}
                        {r.userEmail && <div className="text-xs text-muted">{r.userEmail}</div>}
                      </TD>
                      <TD>
                        <Badge tone={r.paymentStatus === "paid" ? "success" : r.paymentStatus === "pending" ? "warning" : "neutral"}>{r.paymentStatus}</Badge>
                      </TD>
                      <TD className="text-muted">{formatIST(r.createdAt)}</TD>
                      {canRemove && (
                        <TD>
                          <Button variant="danger" size="sm" icon={<UserMinus className="size-4" />} aria-label={`Remove ${r.teamName}`} onClick={() => setRemoving(r)}>
                            Remove
                          </Button>
                        </TD>
                      )}
                    </TR>
                  ))}
                </TBody>
              </Table>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title={<span className="flex items-center gap-2"><Trophy className="size-5 text-gold" aria-hidden /> Results</span>}
            action={isApp ? undefined : <Link href={leaderboardPath(tournament)} target="_blank" className="text-sm text-primary hover:underline">Public leaderboard →</Link>}
          />
          <CardBody>
            {regs.initialLoading || results.initialLoading ? (
              <SkeletonList count={4} className="space-y-2" itemClassName="h-12" />
            ) : (
              <ResultsEntry
                key={`${results.data?.length}:${activeCount}`}
                tournament={tournament}
                regs={regs.data ?? []}
                results={results.data ?? []}
                onSaved={() => {
                  t.refetch();
                  results.refetch();
                }}
              />
            )}
            {results.data && <PayPrizes tournament={tournament} results={results.data} />}
          </CardBody>
        </Card>
      </div>
      {removing && (
        <RemovePlayerDialog
          key={removing.id}
          tournament={tournament}
          reg={removing}
          onClose={() => setRemoving(null)}
          onRemoved={() => {
            t.refetch();
            regs.refetch();
            results.refetch();
          }}
        />
      )}
    </>
  );
}

export function ManageTournamentSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading tournament">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
