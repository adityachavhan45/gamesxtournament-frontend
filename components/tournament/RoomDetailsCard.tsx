"use client";

import { Check, Copy, KeyRound, Lock } from "lucide-react";
import type { Tournament } from "@/lib/types";
import { useCopy } from "@/hooks/useCopy";
import { useNow } from "@/hooks/useNow";
import { Countdown } from "@/components/ui/Countdown";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/format";

const RELEASE_MS = 15 * 60_000;

interface RoomDetailsCardProps {
  tournament: Pick<Tournament, "startTime" | "status" | "roomId" | "roomPass">;
  registered: boolean;
  className?: string;
}

function CopyField({ label, value, copied, onCopy }: { label: string; value: string; copied: boolean; onCopy: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-bg px-3 py-2">
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="font-mono text-lg font-semibold">{value}</p>
      </div>
      <button
        type="button"
        onClick={onCopy}
        className={cn("flex size-9 items-center justify-center rounded-md border", copied ? "border-success text-success" : "border-border text-muted hover:text-fg")}
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      </button>
    </div>
  );
}

export function RoomDetailsCard({ tournament: t, registered, className }: RoomDetailsCardProps) {
  const now = useNow();
  const { copied, copy } = useCopy();
  const toast = useToast();
  const releaseAt = new Date(new Date(t.startTime).getTime() - RELEASE_MS).toISOString();
  const ended = t.status === "completed" || t.status === "cancelled";

  let body: React.ReactNode;
  if (ended) {
    body = <p className="text-sm text-muted">This tournament has {t.status === "completed" ? "ended" : "been cancelled"}.</p>;
  } else if (!registered) {
    body = (
      <div className="flex items-start gap-3 text-sm text-muted">
        <Lock className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p>Room ID and password are visible only to registered teams, 15 minutes before the start.</p>
      </div>
    );
  } else if (t.roomId && t.roomPass) {
    body = (
      <div className="space-y-2">
        <CopyField label="Room ID" value={t.roomId} copied={copied === "id"} onCopy={async () => (await copy("id", t.roomId!)) && toast.success("Room ID copied")} />
        <CopyField label="Password" value={t.roomPass} copied={copied === "pass"} onCopy={async () => (await copy("pass", t.roomPass!)) && toast.success("Password copied")} />
        <p className="text-xs text-warning">Do not share these details. Sharing leads to disqualification.</p>
      </div>
    );
  } else if (now !== 0 && now >= new Date(releaseAt).getTime()) {
    body = <p className="text-sm text-muted">Room details will be published any moment. Stay on this page.</p>;
  } else {
    body = (
      <div className="flex flex-col items-start gap-2">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Lock className="size-4" aria-hidden /> Unlocks 15 minutes before start
        </p>
        <Countdown target={releaseAt} variant="blocks" endedLabel="Releasing…" />
      </div>
    );
  }

  return (
    <section aria-labelledby="room-heading" className={cn("rounded-xl border border-border bg-surface p-4", t.roomId && registered && !ended && "border-success/50", className)}>
      <h2 id="room-heading" className="mb-3 flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
        <KeyRound className="size-5 text-primary" aria-hidden /> Room details
      </h2>
      {body}
    </section>
  );
}
