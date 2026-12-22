import type { ReactNode } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { IMAGES } from "@/lib/images";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

export function LegalLayout({ title, lastUpdated, intro, sections }: { title: string; lastUpdated: string; intro?: ReactNode; sections: LegalSection[] }) {
  return (
    <>
    <PageHero image={IMAGES.legal} eyebrow="Policies" title={title} description={<span className="text-sm text-fg/70">Last updated: <time>{lastUpdated}</time></span>} />
    <div className="mx-auto max-w-6xl px-4 py-8">
      {intro && <header className="max-w-3xl border-b border-border pb-6 text-fg/85">{intro}</header>}
      <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
        <nav aria-label="Table of contents" className="lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto">
          {/* Phones & tablets: collapsed by default so content comes first */}
          <details className="rounded-xl border border-border bg-surface p-4 lg:hidden">
            <summary className="cursor-pointer text-sm font-medium text-muted">Contents ({sections.length})</summary>
            <TocList sections={sections} />
          </details>
          <div className="hidden rounded-xl border border-border bg-surface p-4 lg:block">
            <p className="text-sm font-medium text-muted">Contents</p>
            <TocList sections={sections} />
          </div>
        </nav>
        <article className="max-w-3xl space-y-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-20">
              <h2 id={`${s.id}-h`} className="font-display text-2xl font-semibold tracking-tight">
                {i + 1}. {s.title}
              </h2>
              <div className="mt-3 space-y-3 leading-relaxed text-fg/85 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">{s.body}</div>
            </section>
          ))}
        </article>
      </div>
    </div>
    </>
  );
}

function TocList({ sections }: { sections: LegalSection[] }) {
  return (
    <ol className="mt-3 space-y-2 text-sm">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className="block py-0.5 text-muted hover:text-primary">
            {i + 1}. {s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Placeholder marker for details the operator must fill in. */
export function Edit({ children }: { children: ReactNode }) {
  return <mark className="rounded bg-warning/20 px-1 text-warning">[EDIT: {children}]</mark>;
}
