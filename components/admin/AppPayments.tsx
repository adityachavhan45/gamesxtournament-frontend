"use client";

import { useDeferredValue, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, IndianRupee, Search, X } from "lucide-react";
import { adminApi, type UpiDeposit, type UpiDepositStatus } from "@/lib/api";
import type { AppPaymentSettingsState } from "@/lib/api/admin";
import { useApi } from "@/hooks/useApi";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { formatINR, formatIST } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Skeleton, SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { PublishSwitch } from "./AdminPosts";
import { AdminPageHeader } from "./AdminShell";
import { ConfirmDialog } from "./ConfirmDialog";
import { PaymentQrs } from "./PaymentQrs";

/* ---------- Payment methods ---------- */

const UPI_RE = /^[\w.-]{2,}@[a-zA-Z]{2,}$/;

const settingsSchema = z
  .object({
    upiEnabled: z.boolean(),
    upiId: z.string().trim().max(60, "Too long"),
    upiName: z.string().trim().max(60, "Too long"),
  })
  .superRefine((v, ctx) => {
    if ((v.upiEnabled || v.upiId) && !UPI_RE.test(v.upiId)) ctx.addIssue({ code: "custom", path: ["upiId"], message: "Enter a valid UPI ID (like name@bank)" });
    if (v.upiEnabled && v.upiName.length < 2) ctx.addIssue({ code: "custom", path: ["upiName"], message: "Enter the name on this UPI account" });
  });
type SettingsValues = z.infer<typeof settingsSchema>;

function SettingsForm({ state, onSaved }: { state: AppPaymentSettingsState; onSaved: (s: AppPaymentSettingsState) => void }) {
  const toast = useToast();
  const { settings, canEdit } = state;
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { upiEnabled: settings.upiEnabled, upiId: settings.upiId, upiName: settings.upiName },
  });
  const upiEnabled = useWatch({ control, name: "upiEnabled" });

  async function onSubmit(v: SettingsValues) {
    try {
      onSaved(await adminApi.saveAppPaymentSettings(v));
      toast.success("Direct UPI saved", "The mobile app uses it from now on.");
    } catch (e) {
      toast.error("Couldn't save", e instanceof Error ? e.message : undefined);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {!canEdit && <p className="text-sm text-muted">Only a super admin can change this.</p>}
      <div className="space-y-4 rounded-xl border border-border p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Direct UPI</p>
            <p className="text-xs text-muted">Players pay your UPI ID and send the UTR number. You approve each payment below.</p>
          </div>
          <PublishSwitch checked={upiEnabled} disabled={!canEdit} label="Direct UPI" onChange={(v) => setValue("upiEnabled", v, { shouldDirty: true })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="UPI ID" placeholder="name@bank" autoComplete="off" required={upiEnabled} disabled={!canEdit} error={errors.upiId?.message} {...register("upiId")} />
          <Input label="Name on UPI" autoComplete="off" required={upiEnabled} disabled={!canEdit} error={errors.upiName?.message} {...register("upiName")} />
        </div>
      </div>
      {!upiEnabled && <p className="text-sm text-muted">Direct UPI is off, so players can add money only with your active payment QRs.</p>}
      {canEdit && (
        <div className="flex justify-end">
          <Button type="submit" loading={isSubmitting}>
            Save
          </Button>
        </div>
      )}
    </form>
  );
}

function PaymentMethods() {
  const { data, initialLoading, error, refetch, setData } = useApi(() => adminApi.appPaymentSettings(), "app-payment-settings");
  return (
    <Card>
      <CardHeader title="Direct UPI (optional)" />
      <CardBody>
        {initialLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : !data ? (
          <EmptyState title="Couldn't load the UPI settings" description={error?.message} action={<Button onClick={refetch}>Try again</Button>} />
        ) : (
          <SettingsForm key={data.settings.updatedAt ?? "new"} state={data} onSaved={(s) => setData(() => s)} />
        )}
      </CardBody>
    </Card>
  );
}

/* ---------- UPI payments to approve ---------- */

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger" } as const;
const rejectSchema = z.object({ note: z.string().trim().min(3, "Tell the player why").max(200, "Too long") });

function RejectDialog({ deposit, onClose, onDone }: { deposit: UpiDeposit; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<{ note: string }>({ resolver: zodResolver(rejectSchema), defaultValues: { note: "" } });

  async function onSubmit({ note }: { note: string }) {
    try {
      await adminApi.rejectUpiDeposit(deposit.id, note);
      toast.success("Payment rejected", `${formatINR(deposit.amount)} · ${deposit.player.name}`);
      onDone();
      onClose();
    } catch (e) {
      setError("note", { message: e instanceof Error ? e.message : "Action failed" });
    }
  }

  return (
    <Modal open onClose={onClose} title="Reject payment?" description={`${formatINR(deposit.amount)} from ${deposit.player.name}`} size="sm">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <p className="text-sm text-muted">Nothing is added to the wallet. The player will see your reason.</p>
        <Input label="Reason" placeholder="e.g. No payment found with this UTR" required error={errors.note?.message} {...register("note")} />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" loading={isSubmitting}>
            Reject payment
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function UpiPayments() {
  const toast = useToast();
  const [tab, setTab] = useState<UpiDepositStatus>("pending");
  const [search, setSearch] = useState("");
  // Digits only, so a UTR pasted with spaces still matches. A search looks through every status.
  const utr = useDeferredValue(search.replace(/\D/g, "").slice(0, 12));
  const [approving, setApproving] = useState<UpiDeposit | null>(null);
  const [rejecting, setRejecting] = useState<UpiDeposit | null>(null);
  useResetOnHide(() => {
    setApproving(null);
    setRejecting(null);
  });
  const { data, initialLoading, error, refetch } = useApi(() => adminApi.listUpiDeposits(utr ? { utr } : { status: tab }), `upi-deposits:${utr || tab}`);

  return (
    <section aria-labelledby="upi-payments">
      <h2 id="upi-payments" className="mb-3 font-display text-xl font-semibold tracking-tight">
        UPI payments
      </h2>
      <div className="mb-4 max-w-sm">
        <Input
          label="Search by UTR number"
          type="search"
          inputMode="numeric"
          placeholder="Full UTR or a few digits"
          autoComplete="off"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leading={<Search className="size-4" />}
          hint={utr ? "Showing matches from all payments: to approve, approved and rejected." : undefined}
        />
      </div>
      {!utr && (
        <Tabs
          label="UPI payment status"
          value={tab}
          onChange={(v) => setTab(v as UpiDepositStatus)}
          items={[
            { value: "pending", label: "To approve", count: data?.pending.count },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
          ]}
        />
      )}
      <TabPanel>
        {initialLoading ? (
          <SkeletonList count={4} className="space-y-2" itemClassName="h-14" />
        ) : !data ? (
          <EmptyState title="Couldn't load payments" description={error?.message} action={<Button onClick={refetch}>Try again</Button>} />
        ) : !data.deposits.length ? (
          <EmptyState icon={<IndianRupee className="size-6" />} title={utr ? "No payment with this UTR" : tab === "pending" ? "Nothing to approve" : `No ${tab} payments`} description={utr ? "Check the number, or ask the player to send it again." : "UPI payments sent by players in the app appear here."} />
        ) : (
          <Table caption="UPI payments" labels={["Player", "Amount", "UTR number", "Sent", "Status", "Action"]}>
            <THead>
              <tr>
                <TH>Player</TH>
                <TH>Amount</TH>
                <TH>UTR number</TH>
                <TH>Sent</TH>
                <TH>Status</TH>
                <TH className="text-right">Action</TH>
              </tr>
            </THead>
            <TBody>
              {data.deposits.map((d) => (
                <TR key={d.id}>
                  <TD>
                    <div className="font-medium">{d.player.name}</div>
                    <div className="text-xs text-muted">{d.player.email}</div>
                    <div className="text-xs text-muted">App wallet {formatINR(d.player.walletBalance)}</div>
                  </TD>
                  <TD className="font-semibold tabular-nums">{formatINR(d.amount)}</TD>
                  <TD>
                    <span className="select-all font-mono text-sm">{d.utr}</span>
                    <div className="text-xs text-muted">to {d.paidTo}</div>
                  </TD>
                  <TD className="text-xs text-muted">
                    {formatIST(d.createdAt)}
                    {d.processedAt && <div>Done {formatIST(d.processedAt)}</div>}
                  </TD>
                  <TD>
                    <Badge tone={STATUS_TONE[d.status]}>{d.status}</Badge>
                    {d.adminNote && <div className="mt-1 max-w-48 text-xs text-muted">{d.adminNote}</div>}
                  </TD>
                  <TD className="space-x-1 whitespace-nowrap text-right">
                    {d.status === "pending" ? (
                      <>
                        <Button size="sm" variant="success" icon={<Check className="size-4" />} onClick={() => setApproving(d)}>
                          Approve
                        </Button>
                        <Button size="sm" variant="ghost" icon={<X className="size-4 text-danger" />} onClick={() => setRejecting(d)}>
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
      <ConfirmDialog
        open={!!approving}
        tone="primary"
        title="Approve payment?"
        description={
          approving && (
            <>
              First check in your bank or UPI app that <strong className="text-fg">{formatINR(approving.amount)}</strong> really arrived with UTR <strong className="text-fg">{approving.utr}</strong>. Approving adds it to {approving.player.name}&apos;s app wallet.
            </>
          )
        }
        confirmLabel="Money received, approve"
        onClose={() => setApproving(null)}
        onConfirm={async () => {
          if (!approving) return;
          try {
            const d = await adminApi.approveUpiDeposit(approving.id);
            toast.success("Payment approved", `${formatINR(d.amount)} added to ${d.player.name}'s app wallet.`);
          } catch (e) {
            toast.error("Couldn't approve", e instanceof Error ? e.message : undefined);
          }
          refetch();
        }}
      />
      {rejecting && <RejectDialog key={rejecting.id} deposit={rejecting} onClose={() => setRejecting(null)} onDone={refetch} />}
    </section>
  );
}

export function AppPayments() {
  return (
    <>
      <AdminPageHeader title="Payments" description="How players add money in the mobile app. The website's payments are not affected." />
      <div className="space-y-8">
        <PaymentQrs />
        <PaymentMethods />
        <UpiPayments />
      </div>
    </>
  );
}
