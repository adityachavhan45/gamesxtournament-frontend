"use client";

import { useState } from "react";
import { Plus, ShieldCheck, Wallet } from "lucide-react";
import { walletApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatINR, teamSizeLabel } from "@/lib/format";
import { useGameLabel } from "./GameBadge";
import type { JoinInput, Tournament } from "@/lib/types";

export interface PaymentStepProps {
  tournament: Pick<Tournament, "title" | "game" | "teamSize" | "entryFee">;
  entry: JoinInput;
  /** Joins the tournament; the entry fee is taken from the wallet on the server. */
  onPay: () => Promise<void>;
  onBack: () => void;
  /** Adds money via Razorpay (the parent hides this dialog while the checkout window is open). */
  onTopUp: (amount: number) => Promise<void>;
  /** Changes after a top-up so the balance is re-read. */
  walletKey: number;
}

/** Confirm step: entry fee is paid from the wallet. Shows the balance and offers "Add money" when it's short. */
export function PaymentStep({ tournament, entry, onPay, onBack, onTopUp, walletKey }: PaymentStepProps) {
  const [paying, setPaying] = useState(false);
  const free = tournament.entryFee === 0;
  const { fullName } = useGameLabel(tournament.game);
  const wallet = useApi(() => walletApi.get(), `join-wallet:${walletKey}`);
  const balance = wallet.data?.wallet.balance ?? 0;
  const limits = wallet.data?.limits;
  const shortfall = free ? 0 : Math.max(0, tournament.entryFee - balance);
  const topUp = limits ? Math.min(limits.maxDeposit, Math.max(shortfall, limits.minDeposit)) : shortfall;

  async function handlePay() {
    setPaying(true);
    try {
      await onPay();
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="space-y-4">
      <dl className="divide-y divide-border rounded-xl border border-border bg-surface-2 text-sm">
        {[
          ["Tournament", tournament.title],
          ["Game / Format", `${fullName} · ${teamSizeLabel(tournament.teamSize)}`],
          ["Team", entry.teamName],
          ["Players", entry.players.map((p) => p.ign).join(", ")],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
        <div className="flex justify-between px-4 py-3">
          <dt className="font-semibold">Entry fee</dt>
          <dd className="font-display text-xl font-semibold tracking-tight text-primary">{free ? "FREE" : formatINR(tournament.entryFee)}</dd>
        </div>
      </dl>

      {!free && (
        <div className="space-y-2 rounded-xl border border-border p-4 text-sm">
          {wallet.initialLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : wallet.error && !wallet.data ? (
            <p role="alert" className="text-danger">{wallet.error.message}</p>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted">
                  <Wallet className="size-4" aria-hidden /> Wallet balance
                </span>
                <span className="font-semibold tabular-nums">{formatINR(balance)}</span>
              </div>
              {shortfall > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-warning">You need {formatINR(shortfall)} more.</p>
                  <Button size="sm" icon={<Plus className="size-4" />} disabled={!limits?.paymentsEnabled} onClick={() => onTopUp(topUp)}>
                    Add {formatINR(topUp)}
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-between text-muted">
                  <span>Balance after joining</span>
                  <span className="tabular-nums">{formatINR(balance - tournament.entryFee)}</span>
                </div>
              )}
              {shortfall > 0 && limits && !limits.paymentsEnabled && <p className="text-xs text-muted">Adding money is not available right now.</p>}
            </>
          )}
        </div>
      )}

      <p className="flex items-start gap-2 text-xs text-muted">
        <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden />
        Entry fee for a skill-based tournament, paid from your wallet. Refunded to your wallet if the tournament is cancelled.
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onBack} disabled={paying}>
          Back
        </Button>
        <Button onClick={handlePay} loading={paying} disabled={!free && (wallet.initialLoading || shortfall > 0)} icon={<Wallet className="size-4" />}>
          {free ? "Confirm free entry" : `Pay ${formatINR(tournament.entryFee)} from wallet`}
        </Button>
      </div>
    </div>
  );
}
