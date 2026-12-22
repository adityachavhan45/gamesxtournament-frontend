import type { ReactNode } from "react";
import type { SiteImage } from "@/lib/images";
import { Photo } from "@/components/ui/Photo";

/** Page header with a photo backdrop; text stays readable via a dark scrim. */
export function PageHero({ image, title, description, eyebrow, children }: { image: SiteImage; title: ReactNode; description?: ReactNode; eyebrow?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <Photo image={image} sizes="100vw" eager decorative className="absolute inset-0 -z-10" imgClassName="opacity-60" />
      <div className="absolute inset-0 -z-10 bg-bg/40" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-bg via-bg/70 to-bg/20" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-bg/90 via-bg/50 to-transparent" aria-hidden />
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-16 sm:pb-10 sm:pt-24 lg:pt-28">
        {eyebrow && <p className="mb-2 text-sm font-medium text-primary">{eyebrow}</p>}
        <h1 className="max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-xl text-base leading-relaxed text-fg/80 sm:text-lg">{description}</p>}
        {children}
      </div>
    </section>
  );
}
