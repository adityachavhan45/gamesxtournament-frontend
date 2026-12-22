"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreditCard, ShieldCheck } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { WalletLimits } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

const QUICK = [50, 100, 200, 500, 1000];

function amountSchema(limits: WalletLimits) {
  return z.object({
    amount: z.coerce
      .number({ message: "Enter an amount" })
      .int("Whole rupees only")
      .min(limits.minDeposit, `Minimum is ${formatINR(limits.minDeposit)}`)
      .max(limits.maxDeposit, `Maximum is ${formatINR(limits.maxDeposit)}`),
  });
}

interface AddMoneyModalProps {
  open: boolean;
  onClose: () => void;
  limits: WalletLimits;
  /** Pre-filled amount, e.g. the shortfall for an entry fee. */
  suggested?: number;
  /** Called with the chosen amount. The parent closes this modal, then opens Razorpay (see useAddMoney). */
  onPay: (amount: number) => void;
}

function AddMoneyForm({ limits, suggested, onPay, onClose }: Omit<AddMoneyModalProps, "open">) {
  const schema = amountSchema(limits);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { amount: suggested ? Math.max(suggested, limits.minDeposit) : 100 },
  });

  function onSubmit({ amount }: z.output<typeof schema>) {
    onPay(amount);
  }

  if (!limits.paymentsEnabled) {
    return <p className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-warning">Adding money is not available right now. Please try again later.</p>;
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Amount" type="number" inputMode="numeric" leading="₹" min={limits.minDeposit} max={limits.maxDeposit} required error={errors.amount?.message} {...register("amount")} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Quick amounts">
        {QUICK.filter((a) => a >= limits.minDeposit && a <= limits.maxDeposit).map((a) => (
          <Button key={a} size="sm" variant="secondary" onClick={() => setValue("amount", a, { shouldValidate: true })}>
            {formatINR(a)}
          </Button>
        ))}
      </div>
      <p className="flex items-start gap-2 text-xs text-muted">
        <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden />
        Secure payment by Razorpay (UPI, cards, net banking, wallets). Money is added to your wallet as soon as the payment succeeds.
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" icon={<CreditCard className="size-4" />}>
          Pay with Razorpay
        </Button>
      </div>
    </form>
  );
}

export function AddMoneyModal({ open, onClose, ...rest }: AddMoneyModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Add money" description={`Between ${formatINR(rest.limits.minDeposit)} and ${formatINR(rest.limits.maxDeposit)}.`} size="sm">
      {open && <AddMoneyForm {...rest} onClose={onClose} />}
    </Modal>
  );
}
