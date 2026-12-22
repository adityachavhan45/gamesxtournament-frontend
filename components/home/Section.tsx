import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

export function Section({ id, title, subtitle, action, children }: { id: string; title: ReactNode; subtitle?: string; action?: { href: string; label: string }; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="mb-5 sm:mb-6">
        {/* Title and link share the first line; the subtitle gets the full width below so it never gets squeezed. */}
        <div className="flex items-center justify-between gap-4">
          <h2 id={id} className="min-w-0 font-display text-xl font-semibold tracking-tight sm:text-2xl">
            {title}
          </h2>
          {action && (
            <Link href={action.href} className="flex shrink-0 items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-fg">
              {action.label} <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
