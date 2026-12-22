/** Builds Next.js metadata + schema.org data for game, tournament and blog/news pages. */
import type { Metadata } from "next";
import { SITE_ALT_NAMES, SITE_NAME, SITE_URL } from "../api/seo";
import { PLATFORM_LABEL } from "../format";
import { gameImage, postImage, tournamentImage } from "../images";
import { gamePath, leaderboardPath, postPath, tournamentPath } from "../paths";
import { defaultGameDescription, defaultTournamentDescription } from "../seoDefaults";
import type { Game, Post, Tournament } from "../types";

const abs = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path}`);
const NOT_FOUND: Metadata = { title: "Not found", robots: { index: false, follow: false } };

function pageMetadata({ title, metaTitle, description, path, image, imageAlt, noindex, type = "website", article }: { title: string; metaTitle?: string; description: string; path: string; image: string; imageAlt: string; noindex: boolean; type?: "website" | "article"; article?: { publishedTime: string; modifiedTime?: string; authors: string[]; section: string } }): Metadata {
  const shownTitle = metaTitle || `${title} | ${SITE_NAME}`;
  return {
    // A custom meta title is used exactly as typed; otherwise the site name is appended by the layout template.
    title: metaTitle ? { absolute: metaTitle } : title,
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large" },
    ...(article ? { authors: article.authors.map((name) => ({ name })) } : {}),
    openGraph: { type, siteName: SITE_NAME, locale: "en_IN", url: path, title: shownTitle, description, images: [{ url: abs(image), alt: imageAlt }], ...(article ?? {}) },
    twitter: { card: "summary_large_image", title: shownTitle, description, images: [abs(image)] },
  };
}

export function gameMetadata(game: Game | null): Metadata {
  if (!game) return NOT_FOUND;
  const img = gameImage(game);
  return pageMetadata({
    title: game.name,
    metaTitle: game.seo?.metaTitle,
    description: game.seo?.metaDescription || defaultGameDescription(game),
    path: gamePath(game),
    image: img.src,
    imageAlt: img.alt,
    noindex: !!game.seo?.noindex || !game.active,
  });
}

export function tournamentMetadata(data: { tournament: Tournament; game: Game | null } | null, { leaderboard = false } = {}): Metadata {
  if (!data) return NOT_FOUND;
  const { tournament: t, game } = data;
  const img = tournamentImage(t, game);
  if (leaderboard) {
    const title = `${t.title} Leaderboard`;
    return pageMetadata({
      title,
      description: `Live results and final standings for ${t.title}${game ? ` (${game.name})` : ""} on ${SITE_NAME}.`,
      path: leaderboardPath(t),
      image: img.src,
      imageAlt: img.alt,
      noindex: !!t.seo?.noindex,
    });
  }
  return pageMetadata({
    title: t.title,
    metaTitle: t.seo?.metaTitle,
    description: t.seo?.metaDescription || defaultTournamentDescription(t, game?.name),
    path: tournamentPath(t),
    image: img.src,
    imageAlt: img.alt,
    noindex: !!t.seo?.noindex || t.status === "cancelled",
  });
}

export function postMetadata(post: Post | null): Metadata {
  if (!post) return NOT_FOUND;
  const img = postImage(post);
  return pageMetadata({
    title: post.title,
    metaTitle: post.seo?.metaTitle,
    description: post.seo?.metaDescription || post.excerpt,
    path: postPath(post),
    image: img.src,
    imageAlt: img.alt,
    noindex: !!post.seo?.noindex,
    type: "article",
    article: { publishedTime: post.publishedAt, modifiedTime: post.updatedAt, authors: [post.author], section: post.category },
  });
}

function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

const ORGANIZATION = { "@type": "Organization", name: SITE_NAME, alternateName: SITE_ALT_NAMES, url: `${SITE_URL}/` };

export function gameJsonLd(game: Game) {
  const url = abs(gamePath(game));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${url}#game`,
        name: game.name,
        alternateName: game.shortName !== game.name ? game.shortName : undefined,
        url,
        image: abs(gameImage(game).src),
        description: game.seo?.metaDescription || defaultGameDescription(game),
        gamePlatform: PLATFORM_LABEL[game.platform],
        playMode: game.teamSizes.some((n) => n > 1) ? ["SinglePlayer", "MultiPlayer", "CoOp"] : ["SinglePlayer", "MultiPlayer"],
      },
      breadcrumbs([
        { name: "Home", path: "/" },
        { name: "Games", path: "/games" },
        { name: game.name, path: gamePath(game) },
      ]),
    ],
  };
}

export function tournamentJsonLd({ tournament: t, game }: { tournament: Tournament; game: Game | null }) {
  const url = abs(tournamentPath(t));
  const full = t.filledSlots >= t.slots;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Event",
        "@id": `${url}#event`,
        name: t.title,
        url,
        description: t.seo?.metaDescription || defaultTournamentDescription(t, game?.name),
        image: [abs(tournamentImage(t, game).src)],
        startDate: t.startTime,
        eventStatus: t.status === "cancelled" ? "https://schema.org/EventCancelled" : "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
        location: { "@type": "VirtualLocation", url },
        organizer: ORGANIZATION,
        about: game ? { "@type": "VideoGame", name: game.name, url: abs(gamePath(game)) } : undefined,
        maximumAttendeeCapacity: t.slots,
        remainingAttendeeCapacity: Math.max(0, t.slots - t.filledSlots),
        offers: {
          "@type": "Offer",
          url,
          price: t.entryFee,
          priceCurrency: "INR",
          availability: t.status !== "upcoming" ? "https://schema.org/Discontinued" : full ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
        },
      },
      breadcrumbs([
        { name: "Home", path: "/" },
        { name: "Tournaments", path: "/tournaments" },
        { name: t.title, path: tournamentPath(t) },
      ]),
    ],
  };
}

export function postJsonLd(post: Post) {
  const url = abs(postPath(post));
  const section = post.type === "news" ? { name: "News", path: "/news" } : { name: "Blog", path: "/blog" };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": post.type === "news" ? "NewsArticle" : "BlogPosting",
        "@id": `${url}#article`,
        mainEntityOfPage: url,
        headline: post.title.slice(0, 110),
        description: post.seo?.metaDescription || post.excerpt,
        image: [abs(postImage(post).src)],
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        author: { "@type": "Person", name: post.author },
        publisher: { ...ORGANIZATION, logo: { "@type": "ImageObject", url: `${SITE_URL}/gamesxtournament.webp` } },
        articleSection: post.category,
        keywords: post.seo?.focusKeyword || undefined,
        inLanguage: "en-IN",
      },
      breadcrumbs([{ name: "Home", path: "/" }, section, { name: post.title, path: postPath(post) }]),
    ],
  };
}

/** Site-wide: who runs the site + the site itself (helps Google show the site name). */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { ...ORGANIZATION, "@id": `${SITE_URL}#organization`, logo: { "@type": "ImageObject", url: `${SITE_URL}/gamesxtournament.webp`, width: 2508, height: 2508 } },
      { "@type": "WebSite", "@id": `${SITE_URL}#website`, name: SITE_NAME, alternateName: SITE_ALT_NAMES, url: `${SITE_URL}/`, description: "Daily skill-based custom-room esports tournaments in India for mobile and PC games.", publisher: { "@id": `${SITE_URL}#organization` }, inLanguage: "en-IN" },
    ],
  };
}
