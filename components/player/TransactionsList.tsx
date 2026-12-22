"use client";

import { ArrowDownLeft, ArrowUpRight, Receipt } from "lucide-react";
import { userApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cn, formatINR, formatIST } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonList } from "@/components/ui/Skeleton";

export function TransactionsList({ refreshKey = 0 }: { refreshKey?: number }) {
  const { data, initialLoading } = useApi(() => userApi.transactions(), `tx:${refreshKey}`);
  if (initialLoading) return <SkeletonList count={4} className="space-y-2" itemClassName="h-16" />;
  if (!data?.length) return <EmptyState icon={<Receipt className="size-6" />} title="No transactions yet" description="Money added, entry fees, prizes, refunds and withdrawals will show up here." />;
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
      {data.map((tx) => {
        const credit = tx.amount > 0;
        return (
          <li key={tx.id} className="flex items-center gap-3 px-4 py-3">
            <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", credit ? "bg-success/15 text-success" : "bg-surface-2 text-muted")} aria-hidden>
              {credit ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{tx.description}</p>
              <p className="text-xs text-muted">{formatIST(tx.createdAt)}</p>
            </div>
            <div className="text-right">
              <p className={cn("font-semibold tabular-nums", credit && "text-success")}>
                {credit ? "+" : tx.amount < 0 ? "−" : ""}
                {formatINR(Math.abs(tx.amount))}
              </p>
              {tx.status !== "success" && <Badge tone={tx.status === "pending" ? "warning" : "danger"}>{tx.status}</Badge>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
