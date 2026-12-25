"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { Pencil, Plus, Search, Settings2, Swords, Trash2, XCircle } from "lucide-react";
import { describeCleanup } from "@/lib/api/admin";
import { useApi } from "@/hooks/useApi";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { formatINR, formatIST, teamSizeLabel } from "@/lib/format";
import { prizeTypeLabel } from "@/lib/prizes";
import type { Tournament, TournamentStatus } from "@/lib/types";
import { Button, LinkButton } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { GameBadge, StatusBadge } from "@/components/tournament/GameBadge";
import { useAdminChannel } from "./AdminChannel";
import { AdminPageHeader } from "./AdminShell";
import { ConfirmDialog } from "./ConfirmDialog";

const STATUSES: TournamentStatus[] = ["upcoming", "live", "completed", "cancelled"];

export function AdminTournaments() {
  const { api, base, isApp, tournamentPath } = useAdminChannel();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TournamentStatus | "">("");
  const [cancelling, setCancelling] = useState<Tournament | null>(null);
  const [deleting, setDeleting] = useState<Tournament | null>(null);
  useResetOnHide(() => {
    setCancelling(null);
    setDeleting(null);
  });
  const q = useDeferredValue(search);
  const { data, initialLoading, refetch } = useApi(() => api.listTournaments({ search: q, status: status || undefined }), `${q}:${status}`);

  return (
    <>
      <AdminPageHeader
        title="Tournaments"
        description={isApp ? "Shown only in the mobile app, never on the website." : "Create, edit, cancel and manage tournaments."}
        action={
          <LinkButton href={`${base}/tournaments/new`} size="md">
            <Plus className="size-4" aria-hidden /> New tournament
          </LinkButton>
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <Input label="Search" placeholder="Title or map" value={search} onChange={(e) => setSearch(e.target.value)} leading={<Search className="size-4" />} type="search" />
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as TournamentStatus | "")} placeholder="All statuses" options={STATUSES.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))} />
      </div>
      {initialLoading ? (
        <SkeletonList count={6} className="space-y-2" itemClassName="h-12" />
      ) : !data?.length ? (
        <EmptyState icon={<Swords className="size-6" />} title="No tournaments found" action={<LinkButton href={`${base}/tournaments/new`}>Create tournament</LinkButton>} />
      ) : (
        <Table caption="Tournaments" labels={["Title", "Game / Format", "Start (IST)", "Entry", "Slots", "Status", "Actions"]}>
          <THead>
            <tr>
              <TH>Title</TH>
              <TH>Game / Format</TH>
              <TH>Start (IST)</TH>
              <TH className="text-right">Entry</TH>
              <TH className="text-right">Slots</TH>
              <TH>Status</TH>
              <TH className="text-right">Actions</TH>
            </tr>
          </THead>
          <TBody>
            {data.map((t) => (
              <TR key={t.id}>
                <TD className="font-medium">
                  <Link href={tournamentPath(t)} className="hover:text-primary">
                    {t.title}
                  </Link>
                  <p className="text-xs text-muted">
                    {t.map} · {prizeTypeLabel(t)}
                  </p>
                </TD>
                <TD>
                  <span className="flex items-center gap-2">
                    <GameBadge game={t.game} /> {teamSizeLabel(t.teamSize)}
                  </span>
                </TD>
                <TD className="text-muted">{formatIST(t.startTime)}</TD>
                <TD className="text-right">{t.entryFee ? formatINR(t.entryFee) : "Free"}</TD>
                <TD className="text-right tabular-nums">
                  {t.filledSlots}/{t.slots}
                </TD>
                <TD>
                  <StatusBadge status={t.status} />
                </TD>
                <TD>
                  <div className="flex justify-end gap-1">
                    <LinkButton href={tournamentPath(t)} variant="ghost" size="sm" aria-label={`Manage ${t.title}`}>
                      <Settings2 className="size-4" aria-hidden />
                    </LinkButton>
                    <LinkButton href={`${tournamentPath(t)}/edit`} variant="ghost" size="sm" aria-label={`Edit ${t.title}`}>
                      <Pencil className="size-4" aria-hidden />
                    </LinkButton>
                    <Button variant="ghost" size="sm" aria-label={`Cancel ${t.title}`} disabled={t.status === "completed" || t.status === "cancelled"} onClick={() => setCancelling(t)}>
                      <XCircle className="size-4 text-danger" aria-hidden />
                    </Button>
                    <Button variant="ghost" size="sm" aria-label={`Delete ${t.title}`} onClick={() => setDeleting(t)}>
                      <Trash2 className="size-4 text-danger" aria-hidden />
                    </Button>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
      <ConfirmDialog
        open={!!cancelling}
        title="Cancel tournament?"
        description={
          <>
            <strong className="text-fg">{cancelling?.title}</strong> will be cancelled and all paid entry fees will be refunded. This can&apos;t be undone.
          </>
        }
        confirmLabel="Cancel tournament"
        onClose={() => setCancelling(null)}
        onConfirm={async () => {
          if (!cancelling) return;
          try {
            await api.cancelTournament(cancelling.id);
            toast.success("Tournament cancelled", "Refunds have been initiated.");
            refetch();
          } catch (e) {
            toast.error("Couldn't cancel", e instanceof Error ? e.message : undefined);
          }
        }}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Delete tournament?"
        description={
          <>
            <strong className="text-fg">{deleting?.title}</strong> and its results will be removed permanently, and its feature image deleted from Cloudinary. This can&apos;t be undone. If teams have already registered, cancel it first so they get refunded.
          </>
        }
        confirmLabel="Delete tournament"
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            const images = await api.deleteTournament(deleting.id);
            if (images?.failed) toast.error(`${deleting.title} deleted`, describeCleanup(images));
            else toast.success("Tournament deleted", describeCleanup(images) ?? deleting.title);
            refetch();
          } catch (e) {
            toast.error("Couldn't delete", e instanceof Error ? e.message : undefined);
          }
        }}
      />
    </>
  );
}
