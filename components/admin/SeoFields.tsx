"use client";

import { CheckCircle2, Circle, Search, Sparkles, XCircle } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/lib/api/seo";
import { cn } from "@/lib/format";
import { slugify } from "@/lib/slug";
import type { SeoFormValues } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Checkbox, Input, Textarea } from "@/components/ui/Field";

/** What Google usually shows before cutting text off. */
const TITLE_GOOD = [30, 60] as const;
const DESC_GOOD = [120, 160] as const;

export const EMPTY_SEO: SeoFormValues = { slug: "", metaTitle: "", metaDescription: "", focusKeyword: "", noindex: false };

interface SeoFieldsProps {
  value: SeoFormValues;
  onChange: (patch: Partial<SeoFormValues>) => void;
  errors?: Partial<Record<keyof SeoFormValues, string>>;
  /** e.g. "/games/" or "/tournaments/" */
  basePath: string;
  /** Name/title, used when no meta title / slug is typed. */
  name: string;
  /** Text used when no meta description is typed (shown in the preview). */
  fallbackDescription: string;
  /** Page text the focus keyword should appear in. */
  contentText: string;
  /** Slug saved now (editing). Changing it changes the page's URL. */
  savedSlug?: string;
}

function Counter({ length, good, max }: { length: number; good: readonly [number, number]; max: number }) {
  const tone = length === 0 ? "text-muted" : length > max ? "text-danger" : length >= good[0] && length <= good[1] ? "text-success" : "text-warning";
  return (
    <span className={cn("tabular-nums", tone)}>
      {length}/{good[1]}
    </span>
  );
}

function Check({ ok, children }: { ok: boolean | null; children: React.ReactNode }) {
  const Icon = ok === null ? Circle : ok ? CheckCircle2 : XCircle;
  return (
    <li className="flex items-start gap-2">
      <Icon className={cn("mt-0.5 size-4 shrink-0", ok === null ? "text-muted" : ok ? "text-success" : "text-warning")} aria-hidden />
      <span className={ok === false ? "text-fg" : "text-muted"}>{children}</span>
      <span className="sr-only">{ok === null ? "(not checked)" : ok ? "(done)" : "(to do)"}</span>
    </li>
  );
}

const has = (text: string, kw: string) => !!kw && text.toLowerCase().includes(kw.toLowerCase());

/** SEO card for the game and tournament forms: slug, meta title/description, focus keyword, noindex, Google preview and checks. */
export function SeoFields({ value, onChange, errors, basePath, name, fallbackDescription, contentText, savedSlug }: SeoFieldsProps) {
  const autoSlug = slugify(name) || "your-page";
  const slug = value.slug || savedSlug || autoSlug;
  const title = value.metaTitle || (name ? `${name} | ${SITE_NAME}` : SITE_NAME);
  const description = value.metaDescription || fallbackDescription;
  const kw = value.focusKeyword.trim();
  const host = SITE_URL.replace(/^https?:\/\//, "");
  const slugChanged = !!savedSlug && !!value.slug && value.slug !== savedSlug;

  const checks: { ok: boolean | null; label: string }[] = [
    { ok: kw ? true : false, label: "Set a focus keyword (the phrase people will search, e.g. “BGMI tournament”)." },
    { ok: kw ? has(title, kw) : null, label: "Focus keyword appears in the meta title." },
    { ok: kw ? has(description, kw) : null, label: "Focus keyword appears in the meta description." },
    { ok: kw ? slug.includes(slugify(kw)) : null, label: "Focus keyword appears in the slug (URL)." },
    { ok: kw ? has(contentText, kw) : null, label: "Focus keyword appears in the page content." },
    { ok: value.metaTitle ? value.metaTitle.length >= TITLE_GOOD[0] && value.metaTitle.length <= TITLE_GOOD[1] : false, label: `Meta title is ${TITLE_GOOD[0]}–${TITLE_GOOD[1]} characters.` },
    { ok: value.metaDescription ? value.metaDescription.length >= DESC_GOOD[0] && value.metaDescription.length <= DESC_GOOD[1] : false, label: `Meta description is ${DESC_GOOD[0]}–${DESC_GOOD[1]} characters.` },
  ];
  const done = checks.filter((c) => c.ok).length;

  return (
    <Card>
      <CardHeader title="SEO" action={<span className="text-xs text-muted">{done}/{checks.length} checks passed</span>} />
      <CardBody className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Focus keyword"
            placeholder="e.g. BGMI tournament"
            leading={<Search className="size-4" aria-hidden />}
            value={value.focusKeyword}
            error={errors?.focusKeyword}
            hint="The main phrase this page should rank for. Used for the checks below only."
            onChange={(e) => onChange({ focusKeyword: e.target.value })}
          />
          <div className="flex flex-col gap-1.5">
            <Input
              label="Slug (URL)"
              placeholder={savedSlug || autoSlug}
              addon={basePath}
              value={value.slug}
              error={errors?.slug}
              hint={slugChanged ? "Changing the slug changes the page's URL; old links to the previous slug stop working." : "Leave empty to keep the current one (or create it from the name)."}
              onChange={(e) => onChange({ slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
            />
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" icon={<Sparkles className="size-4" />} onClick={() => onChange({ slug: slugify(kw ? `${kw} ${name}` : name) })} disabled={!name}>
                {kw ? "Generate from keyword + name" : "Generate from name"}
              </Button>
            </div>
          </div>
        </div>

        <Input
          label={
            <span className="flex w-full items-center justify-between gap-2">
              Meta title <Counter length={value.metaTitle.length} good={TITLE_GOOD} max={70} />
            </span>
          }
          placeholder={title}
          value={value.metaTitle}
          error={errors?.metaTitle}
          hint="Shown as the blue link on Google. Put the focus keyword near the start. Leave empty to use the name."
          onChange={(e) => onChange({ metaTitle: e.target.value })}
        />
        <Textarea
          label={
            <span className="flex w-full items-center justify-between gap-2">
              Meta description <Counter length={value.metaDescription.length} good={DESC_GOOD} max={170} />
            </span>
          }
          rows={3}
          placeholder={fallbackDescription}
          value={value.metaDescription}
          error={errors?.metaDescription}
          hint="The grey text under the link on Google. Describe the page and include the focus keyword."
          onChange={(e) => onChange({ metaDescription: e.target.value })}
        />

        <div>
          <p className="mb-2 text-sm font-medium">Google preview</p>
          <div className="rounded-xl border border-border bg-white p-4 text-left" aria-label="Search result preview">
            <p className="truncate text-xs text-[#4d5156]">
              {host} › {basePath.replace(/\//g, "")} › {slug}
            </p>
            <p className="mt-1 line-clamp-1 text-lg leading-snug text-[#1a0dab]">{title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-[#4d5156]">{description || "Add a meta description to control this text."}</p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">SEO checks</p>
          <ul className="space-y-1.5 text-sm">
            {checks.map((c) => (
              <Check key={c.label} ok={c.ok}>
                {c.label}
              </Check>
            ))}
          </ul>
        </div>

        <Checkbox
          label="Hide from search engines (noindex): the page stays visible to visitors but Google won't list it, and it's left out of the sitemap."
          checked={value.noindex}
          onChange={(e) => onChange({ noindex: e.target.checked })}
        />
      </CardBody>
    </Card>
  );
}

/** Plain text from editor HTML (for the keyword check). */
export function htmlToText(html: string | undefined) {
  return (html ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}
