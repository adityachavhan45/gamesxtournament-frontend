"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { PartyPopper } from "lucide-react";
import { tournamentsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useAddMoney } from "@/hooks/useAddMoney";
import { joinSchema, type JoinFormValues } from "@/lib/validation";
import { formatIST } from "@/lib/format";
import { useGameLabel } from "./GameBadge";
import type { JoinInput, Registration, Tournament } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Field";
import { Button, LinkButton } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { PaymentStep } from "./PaymentStep";

type Step = "details" | "payment" | "success";

interface JoinModalProps {
  open: boolean;
  onClose: () => void;
  tournament: Tournament;
  onJoined: (reg: Registration) => void;
}

function JoinForm({ tournament, initial, onNext }: { tournament: Tournament; initial: JoinFormValues; onNext: (v: JoinFormValues) => void }) {
  const count = tournament.teamSize;
  const { game } = useGameLabel(tournament.game);
  const uidLabel = game?.uidLabel ?? "Game ID";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JoinFormValues>({ resolver: zodResolver(joinSchema(count)), defaultValues: initial, mode: "onTouched" });

  return (
    <form id="join-form" noValidate onSubmit={handleSubmit(onNext)} className="space-y-4">
      <Input label="Team name" required autoComplete="off" error={errors.teamName?.message} {...register("teamName")} />
      {Array.from({ length: count }, (_, i) => (
        <fieldset key={i} className="space-y-3 rounded-xl border border-border p-3">
          <legend className="px-1 text-sm font-semibold">{i === 0 ? "Player 1 (you)" : `Player ${i + 1}`}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="In-game name" required autoComplete="off" error={errors.players?.[i]?.ign?.message} {...register(`players.${i}.ign` as const)} />
            <Input label={uidLabel} placeholder={game?.uidPlaceholder} required autoComplete="off" error={errors.players?.[i]?.uid?.message} {...register(`players.${i}.uid` as const)} />
          </div>
        </fieldset>
      ))}
      {errors.players?.root?.message && <p role="alert" className="text-xs text-danger">{errors.players.root.message}</p>}
      <div className="flex justify-end">
        <Button type="submit">Continue to payment</Button>
      </div>
    </form>
  );
}

export function JoinModal({ open, onClose, tournament, onJoined }: JoinModalProps) {
  const { user } = useAuth();
  const toast = useToast();
  const [step, setStep] = useState<Step>("details");
  const [entry, setEntry] = useState<JoinInput | null>(null);
  // While Razorpay is open this dialog is hidden (a modal <dialog> would cover the checkout window).
  const [toppingUp, setToppingUp] = useState(false);
  const toppingUpRef = useRef(false);
  const [walletKey, setWalletKey] = useState(0);
  const { addMoney } = useAddMoney();

  const count = tournament.teamSize;
  const uid = user?.gameIds[tournament.game];
  const initial: JoinFormValues = entry ?? {
    teamName: count === 1 ? user?.name.split(" ")[0] ?? "" : "",
    players: Array.from({ length: count }, (_, i) => ({ ign: i === 0 ? user?.ign ?? "" : "", uid: i === 0 ? uid ?? "" : "" })),
  };

  function close() {
    if (toppingUpRef.current) return; // dialog was hidden for Razorpay, not closed by the player
    onClose();
    // reset after the close animation frame so content doesn't flash
    setTimeout(() => {
      setStep("details");
      setEntry(null);
    }, 0);
  }

  async function topUp(amount: number) {
    toppingUpRef.current = true;
    setToppingUp(true);
    await addMoney(amount);
    toppingUpRef.current = false;
    setToppingUp(false);
    setWalletKey((k) => k + 1);
  }

  async function pay() {
    if (!entry) return;
    try {
      const { registration } = await tournamentsApi.join(tournament.id, entry);
      onJoined(registration);
      setStep("success");
      toast.success("You're in!", `${entry.teamName} is registered for ${tournament.title}.`);
    } catch (e) {
      toast.error("Couldn't complete registration", e instanceof Error ? e.message : undefined);
    }
  }

  const titles: Record<Step, string> = { details: "Join tournament", payment: "Confirm & pay", success: "Registration confirmed" };

  return (
    <Modal open={open && !toppingUp} onClose={close} title={titles[step]} description={step !== "success" ? tournament.title : undefined}>
      {step === "details" && (
        <JoinForm
          tournament={tournament}
          initial={initial}
          onNext={(v) => {
            setEntry(v);
            setStep("payment");
          }}
        />
      )}
      {step === "payment" && entry && <PaymentStep tournament={tournament} entry={entry} onPay={pay} onBack={() => setStep("details")} onTopUp={topUp} walletKey={walletKey} />}
      {step === "success" && (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <PartyPopper className="size-12 text-success" aria-hidden />
          <p className="font-display text-2xl font-semibold tracking-tight">See you in the lobby!</p>
          <p className="text-sm text-muted">
            Room ID and password unlock 15 minutes before the start ({formatIST(tournament.startTime)}) on this page and in your{" "}
            <Link href="/dashboard" className="text-primary underline">
              dashboard
            </Link>
            .
          </p>
          <div className="mt-2 flex gap-2">
            <LinkButton href="/dashboard" variant="outline">
              My matches
            </LinkButton>
            <Button onClick={close}>Done</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
