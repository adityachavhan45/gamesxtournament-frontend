import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { IMAGES } from "@/lib/images";
import { Suspense } from "react";
import { PostsIndex, PostsIndexSkeleton } from "@/components/blog/PostsIndex";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { ListingIntro } from "@/components/seo/ListingIntro";
import { ApiSeed } from "@/components/layout/ApiSeed";
import { cacheKeys, POSTS_PAGE_SIZE } from "@/lib/api/cacheKeys";
import type { SeedSpec } from "@/lib/server/apiSeed";

/** The index as it first opens (no category, page 1), sent with the page. */
const SEED: readonly SeedSpec[] = [
  [cacheKeys.postCategories("news"), "categories"],
  [cacheKeys.latestPosts("news", 1), "posts"],
  [cacheKeys.postList("news", undefined, 1, POSTS_PAGE_SIZE), null],
];

export const metadata: Metadata = staticMetadata({
  title: "Esports Tournament News & Updates",
  description: "Latest GamesX Tournaments news: new tournaments and schedules, results, rule changes and fair-play updates for every game we host.",
  path: "/news",
});

const JSON_LD = staticPageJsonLd({
  type: "CollectionPage",
  path: "/news",
  name: "GamesX Tournaments News",
  description: "Announcements, schedules, results and fair-play updates.",
  breadcrumb: [{ name: "News", path: "/news" }],
});

export default function NewsPage() {
  return (
    <>
      <JsonLd data={JSON_LD} />
      <PageHero image={IMAGES.news} eyebrow="From the GamesX Tournaments team" title="Esports News" description="Announcements, schedules, results and fair-play updates from GamesX Tournaments." />
      <div className="mx-auto max-w-5xl px-4 py-8">
      <ApiSeed specs={SEED}>
        <Suspense fallback={<PostsIndexSkeleton />}>
          <PostsIndex type="news" />
        </Suspense>
      </ApiSeed>
        <ListingIntro kind="news" />
      </div>
    </>
  );
}
