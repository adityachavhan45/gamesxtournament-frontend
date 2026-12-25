"use client";

import { useDeferredValue, useState } from "react";
import { Ban, Search, UserCheck, Users, Wallet } from "lucide-react";
import type { AdminPlayer } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { useAuth } from "@/lib/auth";
import { useGames } from "@/hooks/useGames";
import { formatDateIST, formatINR } from "@/lib/format";
import type { User } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { useAdminChannel } from "./AdminChannel";
import { AdminPageHeader } from "./AdminShell";
import { ConfirmDialog } from "./ConfirmDialog";
import { PlayerWalletModal } from "./PlayerWalletModal";

export function RoleBadge({ role }: { role: User["role"] }) {
  const tone = role === "super_admin" ? "warning" : role === "admin" ? "accent" : role === "player" ? "neutral" : "neutral";
  return <Badge tone={tone}>{role.replace("_", " ")}</Badge>;
}

export function AdminUsers() {
  const { api, isApp } = useAdminChannel();
  const { user: me } = useAuth();
  const { getGame } = useGames();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState<AdminPlayer | null>(null);
  const [walletOf, setWalletOf] = useState<AdminPlayer | null>(null);
  useResetOnHide(() => {
    setTarget(null);
    setWalletOf(null);
  });
  const q = useDeferredValue(search);
  const { data, initialLoading, setData } = useApi(() => api.listUsers(q), `users:${q}`);

  return (
    <>
      <AdminPageHeader title={isApp ? "Players" : "Users"} description={isApp ? "Same accounts as the website. The funds here are the mobile app wallet only." : "Search players, manage bans and update wallet funds (prizes, credits, deductions)."} />
      <div className="mb-4 max-w-md">
        <Input label="Search users" type="search" placeholder="Name, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} leading={<Search className="size-4" />} />
      </div>
      {initialLoading ? (
        <SkeletonList count={6} className="space-y-2" itemClassName="h-12" />
      ) : !data?.length ? (
        <EmptyState icon={<Users className="size-6" />} title="No users found" description="Try a different search." />
      ) : (
        <Table caption="Users" labels={["Name", "Contact", "Game IDs", isApp ? "App wallet" : "Wallet", "Joined", "Status", "Action"]}>
          <THead>
            <tr>
              <TH>Name</TH>
              <TH>Contact</TH>
              <TH>Game IDs</TH>
              <TH>{isApp ? "App wallet" : "Wallet"}</TH>
              <TH>Joined</TH>
              <TH>Status</TH>
              <TH className="text-right">Action</TH>
            </tr>
          </THead>
          <TBody>
            {data.map((u) => (
              <TR key={u.id}>
                <TD className="font-medium">{u.name}</TD>
                <TD className="text-xs">
                  <div>{u.email}</div>
                  <div className="text-muted">{u.phone ? `+91 ${u.phone}` : "No phone yet"}</div>
                </TD>
                <TD className="text-xs text-muted">
                  {Object.entries(u.gameIds).map(([gid, val]) => (
                    <div key={gid}>
                      {getGame(gid)?.shortName ?? gid}: {val}
                    </div>
                  ))}
                  {Object.keys(u.gameIds).length === 0 && "-"}
                </TD>
                <TD className="tabular-nums">
                  <div className="font-semibold">{formatINR(u.walletBalance)}</div>
                  {u.pendingWithdrawal > 0 && <div className="text-xs text-warning">{formatINR(u.pendingWithdrawal)} pending</div>}
                </TD>
                <TD className="text-muted">{formatDateIST(u.createdAt)}</TD>
                <TD>{u.banned ? <Badge tone="danger">Banned</Badge> : <Badge tone="success">Active</Badge>}</TD>
                <TD className="space-x-1 whitespace-nowrap text-right">
                  <Button size="sm" variant="outline" icon={<Wallet className="size-4" />} onClick={() => setWalletOf(u)}>
                    Funds
                  </Button>
                  <Button
                    size="sm"
                    variant={u.banned ? "outline" : "ghost"}
                    disabled={u.id === me?.id}
                    icon={u.banned ? <UserCheck className="size-4" /> : <Ban className="size-4 text-danger" />}
                    onClick={() => setTarget(u)}
                  >
                    {u.banned ? "Unban" : "Ban"}
                  </Button>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
      <PlayerWalletModal
        player={walletOf}
        onClose={() => setWalletOf(null)}
        onChanged={(p) => setData((list) => (list ?? []).map((u) => (u.id === p.id ? p : u)))}
      />
      <ConfirmDialog
        open={!!target}
        title={target?.banned ? "Unban user?" : "Ban user?"}
        tone={target?.banned ? "primary" : "danger"}
        description={
          target?.banned ? (
            <>
              <strong className="text-fg">{target.name}</strong> will be able to log in and join tournaments again, on the website and in the app.
            </>
          ) : (
            <>
              <strong className="text-fg">{target?.name}</strong> won&apos;t be able to log in or join tournaments, on the website or in the app.
            </>
          )
        }
        confirmLabel={target?.banned ? "Unban" : "Ban user"}
        onClose={() => setTarget(null)}
        onConfirm={async () => {
          if (!target) return;
          try {
            const updated = await api.setBanned(target.id, !target.banned);
            setData((list) => (list ?? []).map((u) => (u.id === updated.id ? updated : u)));
            toast.success(updated.banned ? "User banned" : "User unbanned", updated.name);
          } catch (e) {
            toast.error("Action failed", e instanceof Error ? e.message : undefined);
          }
        }}
      />
    </>
  );
}
