import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { IMAGES } from "@/lib/images";
import { Suspense } from "react";
import { PostsIndex, PostsIndexSkeleton } from "@/components/blog/PostsIndex";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { ListingIntro } from "@/components/seo/ListingIntro";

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
      <Suspense fallback={<PostsIndexSkeleton />}>
        <PostsIndex type="blog" />
      </Suspense>
        <ListingIntro kind="blog" />
      </div>
    </>
  );
}
