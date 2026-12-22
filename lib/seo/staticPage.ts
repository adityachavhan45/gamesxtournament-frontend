/**
 * Metadata + schema.org data for static pages (home, listings, about, contact, policies, auth).
 * Every page gets: a self-referencing absolute canonical, full Open Graph / Twitter data (page-level
 * openGraph replaces the root one in Next.js, so the share image and site name must be repeated here),
 * and a WebPage node linked to the site-wide Organization and WebSite nodes from the root layout.
 */
import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "../api/seo";

export const DEFAULT_SHARE_IMAGE = { url: "/gamesxtournament.webp", width: 2508, height: 2508, alt: `${SITE_NAME} logo` };

/** Absolute URL; the home page keeps its trailing slash so canonical, sitemap and schema match exactly. */
const abs = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);

interface StaticMetaInput {
  /** Short title; the layout template adds " | GamesX Tournaments". */
  title?: string;
  /** Full title used as-is (home page, or when the brand is already in it). */
  absoluteTitle?: string;
  description: string;
  path: string;
  /** Private / thin pages: kept out of search results but links are still followed unless `nofollow`. */
  noindex?: boolean;
  nofollow?: boolean;
}

export function staticMetadata({ title, absoluteTitle, description, path, noindex, nofollow }: StaticMetaInput): Metadata {
  const shownTitle = absoluteTitle ?? `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: abs(path) },
    robots: noindex
      ? { index: false, follow: !nofollow, googleBot: { index: false, follow: !nofollow } }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", url: abs(path), title: shownTitle, description, images: [DEFAULT_SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: shownTitle, description, images: [DEFAULT_SHARE_IMAGE.url] },
  };
}

type PageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";

interface StaticJsonLdInput {
  type?: PageType;
  path: string;
  name: string;
  description: string;
  /** Trail after Home, e.g. [{ name: "Tournaments", path: "/tournaments" }]. Omit on the home page. */
  breadcrumb?: { name: string; path: string }[];
  /** Visible "last updated" date (policies). Any string Date can parse. */
  dateModified?: string;
  /** Extra nodes for the same @graph (FAQPage, HowTo, ...). */
  extra?: Record<string, unknown>[];
}

function isoDate(d?: string) {
  if (!d) return undefined;
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? undefined : t.toISOString().slice(0, 10);
}

export function staticPageJsonLd({ type = "WebPage", path, name, description, breadcrumb, dateModified, extra = [] }: StaticJsonLdInput) {
  const url = abs(path);
  const crumbs = breadcrumb && [{ name: "Home", path: "/" }, ...breadcrumb];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: "en-IN",
        isPartOf: { "@id": `${SITE_URL}#website` },
        publisher: { "@id": `${SITE_URL}#organization` },
        ...(type === "AboutPage" || type === "ContactPage" ? { about: { "@id": `${SITE_URL}#organization` } } : {}),
        primaryImageOfPage: { "@type": "ImageObject", url: `${SITE_URL}${DEFAULT_SHARE_IMAGE.url}` },
        ...(isoDate(dateModified) ? { dateModified: isoDate(dateModified) } : {}),
        ...(crumbs ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
      },
      ...(crumbs
        ? [
            {
              "@type": "BreadcrumbList",
              "@id": `${url}#breadcrumb`,
              itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
            },
          ]
        : []),
      ...extra,
    ],
  };
}

/** FAQPage from question/answer pairs that are shown on the page word for word. */
export function faqJsonLd(path: string, items: { question: string; answer: string }[]) {
  return {
    "@type": "FAQPage",
    "@id": `${abs(path)}#faq`,
    mainEntity: items.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })),
  };
}

/** HowTo from steps that are shown on the page. */
export function howToJsonLd(path: string, name: string, steps: { title: string; text: string }[]) {
  return {
    "@type": "HowTo",
    "@id": `${abs(path)}#howto`,
    name,
    step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.text, url: `${abs(path)}#how` })),
  };
}
