"use client";

import Link from "next/link";
import { Banknote, ClipboardList, IndianRupee, Swords, Trophy, Users } from "lucide-react";
import { useApi } from "@/hooks/useApi";
import { formatINR, formatIST, formatNumber, timeAgo } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton, SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { useAdminChannel } from "./AdminChannel";
import { AdminPageHeader } from "./AdminShell";

/** Overview of one channel. In the mobile app section the shared user count makes room for UPI payments to approve. */
export function AdminDashboard() {
  const { api, base, isApp, tournamentPath } = useAdminChannel();
  const stats = useApi(() => api.stats(), "stats");
  const recent = useApi(() => api.recentRegistrations(8), "recent");

  const cards = stats.data
    ? [
        isApp
          ? { label: "UPI payments to approve", value: formatNumber(stats.data.pendingDeposits ?? 0), icon: IndianRupee, tone: "text-accent", href: `${base}/payments` }
          : { label: "Total users", value: formatNumber(stats.data.totalUsers), icon: Users, tone: "text-accent" },
        { label: "Active tournaments", value: formatNumber(stats.data.activeTournaments), icon: Swords, tone: "text-primary" },
        { label: "Registrations (24h)", value: formatNumber(stats.data.registrationsToday), icon: ClipboardList, tone: "text-success" },
        { label: "Entry fee revenue", value: formatINR(stats.data.revenue), icon: IndianRupee, tone: "text-warning" },
        { label: "Prizes paid", value: formatINR(stats.data.prizesPaid), icon: Trophy, tone: "text-gold" },
        { label: "Pending withdrawals", value: formatNumber(stats.data.pendingWithdrawals), icon: Banknote, tone: "text-danger", href: `${base}/withdrawals` },
      ]
    : [];

  return (
    <>
      <AdminPageHeader title={isApp ? "Mobile app" : "Dashboard"} description={isApp ? "Tournaments, wallets and payments of the mobile app only." : "Overview of platform activity."} />
      <section aria-label="Statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.initialLoading
          ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-24" />)
          : cards.map((c) => {
              const Icon = c.icon;
              const body = (
                <>
                  <Icon className={`size-5 ${c.tone}`} aria-hidden />
                  <p className="mt-2 font-display text-2xl font-semibold tracking-tight">{c.value}</p>
                  <p className="text-xs text-muted">{c.label}</p>
                </>
              );
              return "href" in c && c.href ? (
                <Link key={c.label} href={c.href} className="rounded-xl border border-border bg-surface p-4 hover:border-muted/50">
                  {body}
                </Link>
              ) : (
                <div key={c.label} className="rounded-xl border border-border bg-surface p-4">
                  {body}
                </div>
              );
            })}
      </section>
      <Card className="mt-6">
        <CardHeader title="Recent registrations" action={<Link href={`${base}/tournaments`} className="text-sm text-primary hover:underline">Tournaments →</Link>} />
        <div className="p-4">
          {recent.initialLoading ? (
            <SkeletonList count={5} className="space-y-2" itemClassName="h-10" />
          ) : !recent.data?.length ? (
            <EmptyState title="No registrations yet" />
          ) : (
            <Table caption="Recent registrations" labels={["Team", "User", "Tournament", "Payment", "When"]}>
              <THead>
                <tr>
                  <TH>Team</TH>
                  <TH>User</TH>
                  <TH>Tournament</TH>
                  <TH>Payment</TH>
                  <TH>When</TH>
                </tr>
              </THead>
              <TBody>
                {recent.data.map((r) => (
                  <TR key={r.id}>
                    <TD className="font-medium">{r.teamName}</TD>
                    <TD>{r.userName}</TD>
                    <TD>
                      <Link href={tournamentPath({ id: r.tournamentId, slug: r.tournamentSlug })} className="hover:text-primary">
                        {r.tournamentTitle}
                      </Link>
                    </TD>
                    <TD>
                      <Badge tone={r.paymentStatus === "paid" ? "success" : r.paymentStatus === "pending" ? "warning" : "neutral"}>{r.paymentStatus}</Badge>
                    </TD>
                    <TD className="text-muted">
                      <time dateTime={r.createdAt} title={formatIST(r.createdAt)}>{timeAgo(r.createdAt)}</time>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </div>
      </Card>
    </>
  );
}
