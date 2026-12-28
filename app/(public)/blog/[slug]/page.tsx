import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/lib/api";
import { getPostForSeo } from "@/lib/server/seoData";
import { postJsonLd, postMetadata } from "@/lib/server/seoMeta";
import { JsonLd } from "@/components/seo/JsonLd";
import { PostDetail, PostDetailSkeleton } from "@/components/blog/PostDetail";
import { PostSeed } from "@/components/layout/PageSeeds";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return seo.postSlugs("blog").map((slug) => ({ slug }));
}

/** Title, description, canonical, Open Graph and robots come from the post's SEO fields (admin panel). */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
  return postMetadata(await getPostForSeo("blog", slug));
}

async function PostStructuredData({ params }: Props) {
  const post = await getPostForSeo("blog", (await params).slug);
  return post && !post.seo?.noindex ? <JsonLd data={postJsonLd(post)} /> : null;
}

export default function BlogPostPage({ params }: Props) {
  return (
    <Suspense fallback={<PostDetailSkeleton />}>
      <PostStructuredData params={params} />
      <PostSeed type="blog" params={params}>
        <PostDetail type="blog" params={params} />
      </PostSeed>
    </Suspense>
  );
}
