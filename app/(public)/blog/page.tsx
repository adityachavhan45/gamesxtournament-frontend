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
  [cacheKeys.postCategories("blog"), "categories"],
  [cacheKeys.latestPosts("blog", 1), "posts"],
  [cacheKeys.postList("blog", undefined, 1, POSTS_PAGE_SIZE), null],
];

export const metadata: Metadata = staticMetadata({
  title: "Esports Tips & Tournament Guides",
  description: "Guides and tips for esports tournament players: custom room setup, team strategy, points systems and how to get the most out of GamesX Tournaments.",
  path: "/blog",
});

const JSON_LD = staticPageJsonLd({
  type: "CollectionPage",
  path: "/blog",
  name: "GamesX Tournaments Blog",
  description: "Guides, tips and platform deep-dives for esports tournament players.",
  breadcrumb: [{ name: "Blog", path: "/blog" }],
});

export default function BlogPage() {
  return (
    <>
      <JsonLd data={JSON_LD} />
      <PageHero image={IMAGES.blog} eyebrow="Guides & tips" title="Blog" description="Guides, tips and platform deep-dives for esports tournament players." />
      <div className="mx-auto max-w-5xl px-4 py-8">
      <ApiSeed specs={SEED}>
        <Suspense fallback={<PostsIndexSkeleton />}>
          <PostsIndex type="blog" />
        </Suspense>
      </ApiSeed>
        <ListingIntro kind="blog" />
      </div>
    </>
  );
}
