"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AdminPlayer, PlayerWallet } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cn, formatINR, formatIST } from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { SkeletonList } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { useAdminChannel } from "./AdminChannel";

const schema = z.object({
  type: z.enum(["prize", "admin_credit", "admin_debit"]),
  amount: z.coerce.number({ message: "Enter an amount" }).int("Whole rupees only").min(1, "At least ₹1").max(1_000_000, "Too large"),
  note: z.string().trim().min(3, "Write a short reason (e.g. tournament name)").max(150, "Too long"),
});

const TYPE_OPTIONS = [
  { value: "prize", label: "Add prize / winnings" },
  { value: "admin_credit", label: "Add money (other)" },
  { value: "admin_debit", label: "Deduct money" },
];

function AdjustForm({ player, onDone }: { player: AdminPlayer; onDone: (w: PlayerWallet) => void }) {
  const toast = useToast();
  const { api } = useAdminChannel();
  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { type: "prize", amount: "", note: "" } });
  const debit = useWatch({ control, name: "type" }) === "admin_debit";

  async function onSubmit(v: z.output<typeof schema>) {
    try {
      const w = await api.adjustWallet(player.id, v);
      toast.success(debit ? "Money deducted" : "Money added", `${formatINR(v.amount)} · new balance ${formatINR(w.wallet.balance)}`);
      reset({ type: v.type, amount: "", note: "" });
      onDone(w);
    } catch (e) {
      setError("amount", { message: e instanceof Error ? e.message : "Couldn't update the wallet" });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-3 rounded-xl border border-border p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Select label="Action" required options={TYPE_OPTIONS} {...register("type")} />
        <Input label="Amount" type="number" inputMode="numeric" leading="₹" required error={errors.amount?.message} {...register("amount")} />
      </div>
      <Input label="Reason" placeholder="e.g. 1st place, BGMI Sunday Cup" required error={errors.note?.message} {...register("note")} />
      <div className="flex justify-end">
        <Button type="submit" variant={debit ? "danger" : "primary"} loading={isSubmitting}>
          {debit ? "Deduct from wallet" : "Add to wallet"}
        </Button>
      </div>
    </form>
  );
}

/** Admin: one player's wallet: balance, add prize / credit / debit, full history. */
export function PlayerWalletModal({ player, onClose, onChanged }: { player: AdminPlayer | null; onClose: () => void; onChanged: (p: AdminPlayer) => void }) {
  const { api, isApp } = useAdminChannel();
  const { data, initialLoading, setData } = useApi(() => (player ? api.playerWallet(player.id) : Promise.resolve(null)), `pw:${player?.id ?? ""}`);
  const w = data?.wallet;

  return (
    <Modal open={!!player} onClose={onClose} title={player ? `${isApp ? "App wallet" : "Wallet"}: ${player.name}` : "Wallet"} description={player?.email} size="lg">
      {player && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="text-xs text-muted">Balance</p>
              <p className="font-display text-3xl font-semibold tabular-nums tracking-tight">{formatINR(w?.balance ?? player.walletBalance)}</p>
            </div>
            {(w?.pendingWithdrawal ?? player.pendingWithdrawal) > 0 && (
              <div>
                <p className="text-xs text-muted">Pending withdrawal</p>
                <p className="font-display text-3xl font-semibold tabular-nums tracking-tight text-warning">{formatINR(w?.pendingWithdrawal ?? player.pendingWithdrawal)}</p>
              </div>
            )}
          </div>
          <AdjustForm
            player={player}
            onDone={(next) => {
              setData(() => next);
              onChanged(next.player);
            }}
          />
          <section aria-label="Wallet history">
            <h3 className="mb-2 text-sm font-semibold">History</h3>
            {initialLoading ? (
              <SkeletonList count={3} className="space-y-2" itemClassName="h-12" />
            ) : !w?.transactions.length ? (
              <p className="text-sm text-muted">No wallet activity yet.</p>
            ) : (
              <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-xl border border-border">
                {w.transactions.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate">{t.description}</p>
                      <p className="text-xs text-muted">{formatIST(t.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className={cn("font-semibold tabular-nums", t.amount > 0 && "text-success")}>
                        {t.amount > 0 ? "+" : "−"}
                        {formatINR(Math.abs(t.amount))}
                      </p>
                      {t.balanceAfter !== undefined && <p className="text-xs text-muted tabular-nums">Bal {formatINR(t.balanceAfter)}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}
