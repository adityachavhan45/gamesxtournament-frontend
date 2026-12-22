"use client";

import { useNow } from "@/hooks/useNow";
import { cn, splitDuration } from "@/lib/format";

interface CountdownProps {
  target: string;
  /** compact: "2d 04h 12m" inline; blocks: big boxes */
  variant?: "compact" | "blocks";
  endedLabel?: string;
  className?: string;
}

const pad = (n: number) => n.toString().padStart(2, "0");

export function Countdown({ target, variant = "compact", endedLabel = "Started", className }: CountdownProps) {
  const now = useNow();
  const targetMs = new Date(target).getTime();

  if (now === 0) {
    return <span className={cn("tabular-nums text-muted", className)}>--:--:--</span>;
  }

  const diff = targetMs - now;
  if (diff <= 0) return <span className={cn("font-semibold text-success", className)}>{endedLabel}</span>;

  const { days, hours, minutes, seconds } = splitDuration(diff);

  if (variant === "blocks") {
    const parts = [
      { label: "Days", value: days },
      { label: "Hrs", value: hours },
      { label: "Min", value: minutes },
      { label: "Sec", value: seconds },
    ];
    return (
      <div className={cn("flex gap-2", className)} role="timer" aria-label={`Starts in ${days} days ${hours} hours ${minutes} minutes`}>
        {parts.map((p) => (
          <div key={p.label} className="flex min-w-14 flex-col items-center rounded-lg border border-border bg-surface-2 px-2 py-1.5">
            <span className="font-display text-2xl font-semibold tabular-nums tracking-tight">{pad(p.value)}</span>
            <span className="text-[11px] text-muted">{p.label}</span>
          </div>
        ))}
      </div>
    );
  }

  const text = days > 0 ? `${days}d ${pad(hours)}h ${pad(minutes)}m` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return (
    <span className={cn("font-semibold tabular-nums", className)} role="timer">
      {text}
    </span>
  );
}
