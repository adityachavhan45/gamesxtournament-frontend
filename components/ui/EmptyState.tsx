import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/format";

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center", className)}>
      <div className="flex size-12 items-center justify-center rounded-full bg-surface-2 text-muted" aria-hidden>
        {icon ?? <Inbox className="size-6" />}
      </div>
      <div>
        <p className="font-display text-lg font-semibold tracking-tight">{title}</p>
        {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
