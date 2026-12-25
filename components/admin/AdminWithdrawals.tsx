"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Banknote, Check, Copy, X } from "lucide-react";
import type { AdminWithdrawal } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useCopy } from "@/hooks/useCopy";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { formatINR, formatIST } from "@/lib/format";
import type { WithdrawalStatus } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useAdminChannel } from "./AdminChannel";
import { AdminPageHeader } from "./AdminShell";

const STATUS_TONE = { pending: "warning", completed: "success", rejected: "danger" } as const;

function PayTo({ w }: { w: AdminWithdrawal }) {
  const { copied, copy } = useCopy();
  const value = w.method === "upi" ? w.upiId ?? "" : w.accountNumber ?? "";
  return (
    <div className="text-xs">
      {w.method === "upi" ? (
        <div className="font-medium">UPI: {w.upiId}</div>
      ) : (
        <>
          <div className="font-medium">{w.accountName}</div>
          <div>
            A/c {w.accountNumber} · {w.ifsc}
          </div>
        </>
      )}
      <button type="button" onClick={() => copy(w.id, value)} className="mt-1 inline-flex items-center gap-1 text-primary hover:underline">
        {copied === w.id ? <Check className="size-3" aria-hidden /> : <Copy className="size-3" aria-hidden />}
        {copied === w.id ? "Copied" : w.method === "upi" ? "Copy UPI ID" : "Copy account no."}
      </button>
    </div>
  );
}

const actionSchema = z.object({ note: z.string().trim().max(200, "Too long") });

/** Complete (after paying) or reject a request. Rejecting needs a reason. */
function ActionDialog({ action, onClose, onDone }: { action: { w: AdminWithdrawal; kind: "complete" | "reject" } | null; onClose: () => void; onDone: (w: AdminWithdrawal) => void }) {
  const toast = useToast();
  const { api } = useAdminChannel();
  const complete = action?.kind === "complete";
  const schema = complete ? actionSchema : actionSchema.extend({ note: z.string().trim().min(3, "Tell the player why").max(200, "Too long") });
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<{ note: string }>({ resolver: zodResolver(schema), defaultValues: { note: "" } });

  async function onSubmit({ note }: { note: string }) {
    if (!action) return;
    try {
      const w = complete ? await api.completeWithdrawal(action.w.id, note) : await api.rejectWithdrawal(action.w.id, note);
      toast.success(complete ? "Marked as paid" : "Request rejected", `${formatINR(w.amount)} · ${w.player.name}`);
      reset();
      onDone(w);
      onClose();
    } catch (e) {
      setError("note", { message: e instanceof Error ? e.message : "Action failed" });
    }
  }

  return (
    <Modal
      open={!!action}
      onClose={onClose}
      title={complete ? "Mark withdrawal as paid?" : "Reject withdrawal?"}
      description={action ? `${formatINR(action.w.amount)} for ${action.w.player.name}` : undefined}
      size="sm"
    >
      {action && (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <p className="text-sm text-muted">
            {complete
              ? `Send ${formatINR(action.w.amount)} to the player first. Confirming deducts it from their wallet (balance now ${formatINR(action.w.player.walletBalance)}).`
              : "The player's wallet is not changed. They will see your reason."}
          </p>
          <Input
            label={complete ? "Payment reference (optional)" : "Reason"}
            placeholder={complete ? "UPI / bank transaction ID" : "e.g. UPI ID is invalid"}
            required={!complete}
            error={errors.note?.message}
            {...register("note")}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" variant={complete ? "success" : "danger"} loading={isSubmitting}>
              {complete ? "Yes, mark as paid" : "Reject request"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export function AdminWithdrawals() {
  const { api, isApp } = useAdminChannel();
  const [tab, setTab] = useState<WithdrawalStatus>("pending");
  const [action, setAction] = useState<{ w: AdminWithdrawal; kind: "complete" | "reject" } | null>(null);
  useResetOnHide(() => setAction(null));
  const { data, initialLoading, refetch } = useApi(() => api.listWithdrawals(tab), `wd:${tab}`);

  return (
    <>
      <AdminPageHeader
        title="Withdrawals"
        description={data ? `${data.pending.count} pending · ${formatINR(data.pending.total)} to pay` : isApp ? "Withdrawal requests from the mobile app." : "Player withdrawal requests."}
      />
      <Tabs
        label="Withdrawal status"
        value={tab}
        onChange={(v) => setTab(v as WithdrawalStatus)}
        items={[
          { value: "pending", label: "Pending", count: data?.pending.count },
          { value: "completed", label: "Completed" },
          { value: "rejected", label: "Rejected" },
        ]}
      />
      <TabPanel>
        {initialLoading ? (
          <SkeletonList count={5} className="space-y-2" itemClassName="h-14" />
        ) : !data?.withdrawals.length ? (
          <EmptyState icon={<Banknote className="size-6" />} title={tab === "pending" ? "No pending requests" : `No ${tab} requests`} description="Requests from players appear here." />
        ) : (
          <Table caption="Withdrawal requests" labels={["Player", "Amount", "Pay to", "Requested", "Status", "Action"]}>
            <THead>
              <tr>
                <TH>Player</TH>
                <TH>Amount</TH>
                <TH>Pay to</TH>
                <TH>Requested</TH>
                <TH>Status</TH>
                <TH className="text-right">Action</TH>
              </tr>
            </THead>
            <TBody>
              {data.withdrawals.map((w) => (
                <TR key={w.id}>
                  <TD>
                    <div className="font-medium">{w.player.name}</div>
                    <div className="text-xs text-muted">{w.player.email}</div>
                    <div className="text-xs text-muted">Wallet {formatINR(w.player.walletBalance)}</div>
                  </TD>
                  <TD className="font-semibold tabular-nums">{formatINR(w.amount)}</TD>
                  <TD>
                    <PayTo w={w} />
                  </TD>
                  <TD className="text-xs text-muted">
                    {formatIST(w.createdAt)}
                    {w.processedAt && <div>Done {formatIST(w.processedAt)}</div>}
                  </TD>
                  <TD>
                    <Badge tone={STATUS_TONE[w.status]}>{w.status}</Badge>
                    {w.adminNote && <div className="mt-1 max-w-48 text-xs text-muted">{w.adminNote}</div>}
                  </TD>
                  <TD className="space-x-1 whitespace-nowrap text-right">
                    {w.status === "pending" ? (
                      <>
                        <Button size="sm" variant="success" icon={<Check className="size-4" />} onClick={() => setAction({ w, kind: "complete" })}>
                          Mark paid
                        </Button>
                        <Button size="sm" variant="ghost" icon={<X className="size-4 text-danger" />} onClick={() => setAction({ w, kind: "reject" })}>
                          Reject
                        </Button>
                      </>
                    ) : (
                      <span className="text-xs text-muted">-</span>
                    )}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </TabPanel>
      <ActionDialog key={action ? `${action.w.id}:${action.kind}` : "none"} action={action} onClose={() => setAction(null)} onDone={() => refetch()} />
    </>
  );
}
