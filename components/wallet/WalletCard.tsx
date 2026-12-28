"use client";

import { useState } from "react";
import { Banknote, Plus, Wallet } from "lucide-react";
import { walletApi, type WalletState } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useAuth } from "@/lib/auth";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { useAddMoney } from "@/hooks/useAddMoney";
import { formatINR, formatIST } from "@/lib/format";
import type { Withdrawal } from "@/lib/types";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { TransactionsList } from "@/components/player/TransactionsList";
import { AddMoneyModal } from "./AddMoneyModal";
import { WithdrawModal } from "./WithdrawModal";

const STATUS_TONE = { pending: "warning", completed: "success", rejected: "danger" } as const;

function WithdrawalRow({ w, onCancel }: { w: Withdrawal; onCancel: (id: string) => void }) {
  const to = w.method === "upi" ? w.upiId : `A/c ••${w.accountNumber?.slice(-4)} · ${w.ifsc}`;
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">
          {formatINR(w.amount)} <span className="text-muted">→ {to}</span>
        </p>
        <p className="text-xs text-muted">
          {formatIST(w.createdAt)}
          {w.adminNote && ` · ${w.adminNote}`}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge tone={STATUS_TONE[w.status]}>{w.status}</Badge>
        {w.status === "pending" && (
          <Button size="sm" variant="ghost" onClick={() => onCancel(w.id)}>
            Cancel
          </Button>
        )}
      </div>
    </li>
  );
}

/**
 * Player wallet: balance, Add money (Razorpay), Withdraw, withdrawal requests and (optionally) history.
 * Used on the dashboard (history lives in its Transactions tab there) and on the profile page.
 */
export function WalletCard({ showHistory = true, className, onChange }: { showHistory?: boolean; className?: string; /** After money is added / a withdrawal changes. */ onChange?: () => void }) {
  const toast = useToast();
  const { user } = useAuth();
  const { data, initialLoading, setData, error } = useApi(() => walletApi.get(), "wallet", { cacheKey: user ? `wallet:${user.id}` : undefined });
  const [modal, setModal] = useState<"add" | "withdraw" | null>(null);
  const [historyKey, setHistoryKey] = useState(0);
  const { addMoney, paying } = useAddMoney();
  useResetOnHide(() => setModal(null));

  function update(state: WalletState) {
    setData(() => state);
    setHistoryKey((k) => k + 1);
    onChange?.();
  }

  async function pay(amount: number) {
    setModal(null); // close the dialog first so Razorpay's window is on top
    const state = await addMoney(amount);
    if (state) update(state);
  }

  async function cancel(id: string) {
    try {
      update(await walletApi.cancelWithdrawal(id));
      toast.success("Withdrawal request cancelled");
    } catch (e) {
      toast.error("Couldn't cancel", e instanceof Error ? e.message : undefined);
    }
  }

  const w = data?.wallet;
  return (
    <>
      <Card className={className}>
        <CardHeader title={<span className="flex items-center gap-2"><Wallet className="size-5 text-primary" aria-hidden /> Wallet</span>} />
        <CardBody className="space-y-5">
          {initialLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : !w || !data ? (
            <p role="alert" className="text-sm text-danger">{error?.message ?? "Couldn't load your wallet."}</p>
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-muted">Balance</p>
                  <p className="font-display text-4xl font-semibold tabular-nums tracking-tight">{formatINR(w.balance)}</p>
                  {w.pendingWithdrawal > 0 && (
                    <p className="mt-1 text-xs text-muted">
                      {formatINR(w.pendingWithdrawal)} in pending withdrawal · {formatINR(w.available)} available
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button icon={<Plus className="size-4" />} loading={paying} onClick={() => setModal("add")}>
                    Add money
                  </Button>
                  <Button variant="outline" icon={<Banknote className="size-4" />} onClick={() => setModal("withdraw")}>
                    Withdraw
                  </Button>
                </div>
              </div>
              {w.withdrawals.length > 0 && (
                <section aria-labelledby="wd-heading">
                  <h3 id="wd-heading" className="mb-2 text-sm font-semibold">
                    Withdrawal requests
                  </h3>
                  <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                    {w.withdrawals.slice(0, 5).map((x) => (
                      <WithdrawalRow key={x.id} w={x} onCancel={cancel} />
                    ))}
                  </ul>
                </section>
              )}
              {showHistory && (
                <section aria-labelledby="tx-heading">
                  <h3 id="tx-heading" className="mb-2 text-sm font-semibold">
                    Wallet history
                  </h3>
                  <TransactionsList refreshKey={historyKey} />
                </section>
              )}
            </>
          )}
        </CardBody>
      </Card>
      {data && (
        <>
          <AddMoneyModal open={modal === "add"} onClose={() => setModal(null)} limits={data.limits} onPay={pay} />
          <WithdrawModal open={modal === "withdraw"} onClose={() => setModal(null)} limits={data.limits} available={data.wallet.available} onRequested={update} />
        </>
      )}
    </>
  );
}
