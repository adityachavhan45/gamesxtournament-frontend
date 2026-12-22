"use client";

import { useState } from "react";
import { Gamepad2, Pencil, Plus } from "lucide-react";
import { adminApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { invalidateGames } from "@/hooks/useGames";
import { PLATFORM_LABEL, teamSizeLabel } from "@/lib/format";
import { gameImage } from "@/lib/images";
import type { Game } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Photo } from "@/components/ui/Photo";
import { SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { AdminPageHeader } from "./AdminShell";
import { PublishSwitch } from "./AdminPosts";
import { DeleteGameButton } from "./GameEditor";
import { adminGamePath } from "@/lib/paths";

export function AdminGames() {
  const toast = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);
  const { data, initialLoading, setData } = useApi(() => adminApi.listGames(), "admin-games");

  async function toggle(g: Game, active: boolean) {
    setBusyId(g.id);
    try {
      await adminApi.setGameActive(g.id, active);
      setData((list) => (list ?? []).map((x) => (x.id === g.id ? { ...x, active } : x)));
      invalidateGames();
      toast.success(active ? "Game activated" : "Game hidden", g.name);
    } catch (e) {
      toast.error("Couldn't update game", e instanceof Error ? e.message : undefined);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Games"
        description="Add any game you want to run tournaments for. Inactive games are hidden from players."
        action={
          <LinkButton href="/admin/games/new">
            <Plus className="size-4" aria-hidden /> Add game
          </LinkButton>
        }
      />
      {initialLoading ? (
        <SkeletonList count={6} className="space-y-2" itemClassName="h-12" />
      ) : !data?.length ? (
        <EmptyState icon={<Gamepad2 className="size-6" />} title="No games yet" action={<LinkButton href="/admin/games/new">Add your first game</LinkButton>} />
      ) : (
        <Table caption="Games" labels={["Game", "Platform", "Team sizes", "Player ID", "Tournaments", "Active", "Actions"]}>
          <THead>
            <tr>
              <TH>Game</TH>
              <TH>Platform</TH>
              <TH>Team sizes</TH>
              <TH>Player ID</TH>
              <TH className="text-right">Tournaments</TH>
              <TH>Active</TH>
              <TH className="text-right">Actions</TH>
            </tr>
          </THead>
          <TBody>
            {data.map((g) => (
              <TR key={g.id}>
                <TD>
                  <div className="flex items-center gap-3">
                    <Photo image={gameImage(g)} sizes="80px" decorative className="aspect-5/2 w-20 shrink-0 rounded-md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge tone={g.tone}>{g.shortName}</Badge>
                        <span className="font-medium">{g.name}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">id: {g.id}</p>
                    </div>
                  </div>
                </TD>
                <TD>{PLATFORM_LABEL[g.platform]}</TD>
                <TD className="text-xs">{g.teamSizes.map(teamSizeLabel).join(", ")}</TD>
                <TD className="text-xs text-muted">{g.uidLabel}</TD>
                <TD className="text-right tabular-nums">{g.tournamentCount}</TD>
                <TD>
                  <PublishSwitch checked={g.active} disabled={busyId === g.id} label={`Active: ${g.name}`} onChange={(v) => toggle(g, v)} />
                </TD>
                <TD className="text-right">
                  <div className="flex justify-end gap-1">
                    <LinkButton variant="ghost" size="sm" href={adminGamePath(g)} aria-label={`Edit ${g.name}`}>
                      <Pencil className="size-4" aria-hidden />
                    </LinkButton>
                    <DeleteGameButton game={g} size="sm" iconOnly onDeleted={() => setData((list) => (list ?? []).filter((x) => x.id !== g.id))} />
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </>
  );
}
