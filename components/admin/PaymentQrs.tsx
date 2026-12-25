"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, Plus, QrCode, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/api";
import type { PaymentQr, PaymentQrState } from "@/lib/api/admin";
import { useApi } from "@/hooks/useApi";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { formatINR } from "@/lib/format";
import { checkImageFile, IMAGE_TYPES, readImageFile } from "@/lib/imageFile";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { SkeletonList } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { PublishSwitch } from "./AdminPosts";
import { ConfirmDialog } from "./ConfirmDialog";

const schema = z.object({
  image: z.string().min(1, "Upload the QR image"),
  amount: z.coerce.number({ message: "Enter an amount" }).int("Whole rupees only").min(1, "At least ₹1").max(100_000, "Too large"),
  accountName: z.string().trim().min(2, "Enter whose account this is").max(60, "Too long"),
  upiId: z
    .string()
    .trim()
    .max(60, "Too long")
    .refine((v) => !v || /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(v), "Enter a valid UPI ID (like name@bank)"),
  active: z.boolean(),
});

/** The whole QR on white, never cropped. */
function QrImage({ src, alt, size, className = "" }: { src: string; alt: string; size: number; className?: string }) {
  return (
    <span style={{ width: size, height: size }} className={`relative block shrink-0 overflow-hidden rounded-lg border border-border bg-white ${className}`}>
      <Image src={src} alt={alt} fill unoptimized className="object-contain" />
    </span>
  );
}

function AddQrDialog({ onClose, onAdded }: { onClose: () => void; onAdded: (s: PaymentQrState) => void }) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { image: "", amount: "", accountName: "", upiId: "", active: true },
  });
  const [image, active] = useWatch({ control, name: ["image", "active"] });

  async function onFile(file: File | undefined) {
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) return setError("image", { message: problem });
    setReading(true);
    try {
      setValue("image", await readImageFile(file), { shouldValidate: true });
    } catch (e) {
      setError("image", { message: e instanceof Error ? e.message : "Couldn't load the image" });
    } finally {
      setReading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function onSubmit(v: z.output<typeof schema>) {
    try {
      onAdded(await adminApi.addPaymentQr(v));
      toast.success("QR added", v.active ? `Players now see it for ${formatINR(v.amount)}.` : "Switch it on when you want players to see it.");
      onClose();
    } catch (e) {
      toast.error("Couldn't add the QR", e instanceof Error ? e.message : undefined);
    }
  }

  return (
    <Modal open onClose={onClose} title="Add payment QR" description="One QR for one fixed amount." size="sm">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          {image && <QrImage src={image} alt="Selected QR" size={192} className="mx-auto" />}
          <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => onFile(e.target.files?.[0])} />
          <Button variant="secondary" loading={reading} icon={<ImagePlus className="size-4" />} onClick={() => fileRef.current?.click()} className="w-full">
            {image ? "Change QR image" : "Upload QR image"}
          </Button>
          {errors.image && (
            <p role="alert" className="text-xs text-danger">
              {errors.image.message}
            </p>
          )}
        </div>
        <Input label="Amount" type="number" inputMode="numeric" leading="₹" placeholder="50" required error={errors.amount?.message} {...register("amount")} />
        <Input label="Account name" placeholder="e.g. HDFC account" hint="Players see this name." autoComplete="off" required error={errors.accountName?.message} {...register("accountName")} />
        <Input label="UPI ID (optional)" placeholder="name@bank" hint="Adds an “Open UPI app” button in the app." autoComplete="off" error={errors.upiId?.message} {...register("upiId")} />
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm">
            Activate now
            <span className="block text-xs text-muted">Any other QR of the same amount is switched off.</span>
          </p>
          <PublishSwitch checked={active} label="Activate now" onChange={(v) => setValue("active", v)} />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Add QR
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/** QR images with a fixed amount. Players choose an amount in the app and see the active QR for it. */
export function PaymentQrs() {
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<PaymentQr | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  useResetOnHide(() => {
    setAdding(false);
    setDeleting(null);
  });
  const { data, initialLoading, error, refetch, setData } = useApi(() => adminApi.paymentQrs(), "payment-qrs");

  async function toggle(qr: PaymentQr, active: boolean) {
    setBusy(qr.id);
    try {
      const next = await adminApi.setPaymentQrActive(qr.id, active);
      setData(() => next);
      toast.success(active ? "QR is active" : "QR switched off", `${formatINR(qr.amount)} · ${qr.accountName}`);
    } catch (e) {
      toast.error("Couldn't change the QR", e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Payment QRs"
        action={
          data?.canEdit && (
            <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>
              Add QR
            </Button>
          )
        }
      />
      <CardBody>
        <p className="mb-4 text-sm text-muted">
          Players choose one of these amounts in the app and pay the active QR. Each amount has one active QR at a time.
          {data && !data.canEdit && " Only a super admin can change them."}
        </p>
        {initialLoading ? (
          <SkeletonList count={3} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" itemClassName="h-32" />
        ) : !data ? (
          <EmptyState title="Couldn't load the QRs" description={error?.message} action={<Button onClick={refetch}>Try again</Button>} />
        ) : !data.qrs.length ? (
          <EmptyState icon={<QrCode className="size-6" />} title="No payment QRs yet" description="Add a QR for each amount players can add, like ₹20, ₹50 and ₹100." />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.qrs.map((qr) => (
              <li key={qr.id} className={`flex gap-3 rounded-xl border p-3 ${qr.active ? "border-success/40 bg-success/5" : "border-border"}`}>
                <QrImage src={qr.image} alt={`QR for ${formatINR(qr.amount)}, ${qr.accountName}`} size={96} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl font-semibold tabular-nums tracking-tight">{formatINR(qr.amount)}</span>
                    <Badge tone={qr.active ? "success" : "neutral"}>{qr.active ? "Active" : "Off"}</Badge>
                  </p>
                  <p className="truncate text-sm">{qr.accountName}</p>
                  {qr.upiId && <p className="truncate text-xs text-muted">{qr.upiId}</p>}
                  {data.canEdit && (
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <PublishSwitch checked={qr.active} disabled={busy !== null} label={`${formatINR(qr.amount)} QR of ${qr.accountName}`} onChange={(v) => toggle(qr, v)} />
                      <Button variant="ghost" size="sm" aria-label={`Delete ${formatINR(qr.amount)} QR of ${qr.accountName}`} onClick={() => setDeleting(qr)}>
                        <Trash2 className="size-4 text-danger" aria-hidden />
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
      {adding && <AddQrDialog onClose={() => setAdding(false)} onAdded={(s) => setData(() => s)} />}
      <ConfirmDialog
        open={!!deleting}
        title="Delete QR?"
        description={
          deleting && (
            <>
              The {formatINR(deleting.amount)} QR of <strong className="text-fg">{deleting.accountName}</strong> will be deleted with its image. Payments already sent stay in the list below.
            </>
          )
        }
        confirmLabel="Delete QR"
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            const next = await adminApi.deletePaymentQr(deleting.id);
            setData(() => next);
            toast.success("QR deleted");
          } catch (e) {
            toast.error("Couldn't delete the QR", e instanceof Error ? e.message : undefined);
          }
        }}
      />
    </Card>
  );
}
