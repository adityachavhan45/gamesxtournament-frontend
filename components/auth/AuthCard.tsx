import type { ReactNode } from "react";
import { IMAGES } from "@/lib/images";
import { Photo } from "@/components/ui/Photo";

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-2 lg:items-stretch">
      {/* Photo panel: desktop only, so phones go straight to the form */}
      <div className="relative isolate hidden overflow-hidden rounded-2xl border border-border lg:flex lg:flex-col lg:justify-end">
        <Photo image={IMAGES.auth} sizes="(min-width: 1024px) 32rem, 0px" eager decorative className="absolute inset-0 -z-10" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-bg via-bg/60 to-bg/10" aria-hidden />
        <div className="p-8">
          <p className="font-display text-2xl font-semibold tracking-tight">Daily custom-room tournaments for mobile and PC players.</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md lg:max-w-none lg:self-center">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-7">
          <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-4 text-center text-sm text-muted">{footer}</div>}
      </div>
    </div>
  );
}

export function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}
