"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Banknote } from "lucide-react";
import { walletApi, type WalletState } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { WalletLimits, WithdrawalInput } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

function withdrawSchema(min: number, available: number) {
  return z
    .object({
      amount: z.coerce
        .number({ message: "Enter an amount" })
        .int("Whole rupees only")
        .min(min, `Minimum withdrawal is ${formatINR(min)}`)
        .max(available, `You can withdraw at most ${formatINR(available)}`),
      method: z.enum(["upi", "bank"]),
      upiId: z.string().trim(),
      accountName: z.string().trim(),
      accountNumber: z.string().trim(),
      ifsc: z.string().trim().toUpperCase(),
    })
    .superRefine((v, ctx) => {
      if (v.method === "upi") {
        if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(v.upiId)) ctx.addIssue({ code: "custom", path: ["upiId"], message: "Enter a valid UPI ID (like name@bank)" });
        return;
      }
      if (v.accountName.length < 2) ctx.addIssue({ code: "custom", path: ["accountName"], message: "Enter the account holder's name" });
      if (!/^\d{9,18}$/.test(v.accountNumber)) ctx.addIssue({ code: "custom", path: ["accountNumber"], message: "Account number must be 9–18 digits" });
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.ifsc)) ctx.addIssue({ code: "custom", path: ["ifsc"], message: "Enter a valid IFSC code" });
    });
}

interface WithdrawModalProps {
  open: boolean;
  onClose: () => void;
  limits: WalletLimits;
  available: number;
  onRequested: (state: WalletState) => void;
}

function WithdrawForm({ limits, available, onRequested, onClose }: Omit<WithdrawModalProps, "open">) {
  const toast = useToast();
  const schema = withdrawSchema(limits.minWithdrawal, available);
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { amount: available, method: "upi", upiId: "", accountName: "", accountNumber: "", ifsc: "" },
  });
  const method = useWatch({ control, name: "method" });

  async function onSubmit(v: z.output<typeof schema>) {
    const input: WithdrawalInput =
      v.method === "upi"
        ? { amount: v.amount, method: "upi", upiId: v.upiId }
        : { amount: v.amount, method: "bank", accountName: v.accountName, accountNumber: v.accountNumber, ifsc: v.ifsc };
    try {
      const state = await walletApi.requestWithdrawal(input);
      toast.success("Withdrawal requested", `${formatINR(v.amount)} will be sent after review.`);
      onRequested(state);
      onClose();
    } catch (e) {
      setError("amount", { message: e instanceof Error ? e.message : "Request failed" });
    }
  }

  if (available < limits.minWithdrawal) {
    return (
      <p className="text-sm text-muted">
        You need at least {formatINR(limits.minWithdrawal)} available to withdraw. Available now: {formatINR(available)}.
      </p>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Amount" type="number" inputMode="numeric" leading="₹" required hint={`Available: ${formatINR(available)}`} error={errors.amount?.message} {...register("amount")} />
      <Select
        label="Send to"
        required
        options={[
          { value: "upi", label: "UPI ID" },
          { value: "bank", label: "Bank account" },
        ]}
        {...register("method")}
      />
      {method === "upi" ? (
        <Input label="UPI ID" placeholder="name@bank" autoComplete="off" required error={errors.upiId?.message} {...register("upiId")} />
      ) : (
        <>
          <Input label="Account holder name" autoComplete="name" required error={errors.accountName?.message} {...register("accountName")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Account number" inputMode="numeric" autoComplete="off" required error={errors.accountNumber?.message} {...register("accountNumber")} />
            <Input label="IFSC" autoComplete="off" required className="uppercase" error={errors.ifsc?.message} {...register("ifsc")} />
          </div>
        </>
      )}
      <p className="text-xs text-muted">Requests are reviewed by our team. The amount leaves your wallet once the transfer is completed.</p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting} icon={<Banknote className="size-4" />}>
          Request withdrawal
        </Button>
      </div>
    </form>
  );
}

export function WithdrawModal({ open, onClose, ...rest }: WithdrawModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Withdraw money" description={`Minimum ${formatINR(rest.limits.minWithdrawal)}.`} size="sm">
      {open && <WithdrawForm {...rest} onClose={onClose} />}
    </Modal>
  );
}
