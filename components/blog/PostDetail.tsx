"use client";

import Link from "next/link";
import { use } from "react";
import { ChevronLeft } from "lucide-react";
import { postsApi } from "@/lib/api";
import { SITE_URL } from "@/lib/api/seo";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, RELATED_COUNT } from "@/lib/api/cacheKeys";
import { CARD_ROW, formatDateIST } from "@/lib/format";
import { postPath } from "@/lib/paths";
import { cleanRichText } from "@/lib/richText";
import type { Post, PostType } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { CoverArt } from "./CoverArt";
import { PostCard, PostCardSkeleton } from "./PostCard";
import { ShareButtons } from "./ShareButtons";

const LABEL: Record<PostType, string> = { blog: "Blog", news: "News" };

export function PostDetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-8" role="status" aria-label="Loading post">
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="aspect-video w-full rounded-xl" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="h-4 w-full" />
      ))}
    </div>
  );
}

function Related({ post }: { post: Pick<Post, "type" | "slug"> }) {
  const { data, initialLoading } = useApi(() => postsApi.related(post, RELATED_COUNT), `related:${post.type}:${post.slug}`, { cacheKey: cacheKeys.relatedPosts(post.type, post.slug, RELATED_COUNT) });
  if (initialLoading) {
    return (
      <div className={CARD_ROW}>
        {[0, 1, 2].map((i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (!data?.length) return <EmptyState title={`No other ${post.type === "news" ? "news" : "posts"} yet`} />;
  return (
    <div className={CARD_ROW}>
      {data.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}

export function PostDetail({ type, params }: { type: PostType; params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data: post, initialLoading } = useApi(() => postsApi.getBySlug(type, slug), `${type}:${slug}`, { cacheKey: cacheKeys.post(type, slug) });

  if (initialLoading) return <PostDetailSkeleton />;
  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title="Post not found" description="It may have been unpublished or moved." action={<LinkButton href={`/${type}`}>Back to {LABEL[type]}</LinkButton>} />
      </div>
    );
  }

  const url = `${SITE_URL}${postPath(post)}`;
  const updated = post.updatedAt && new Date(post.updatedAt).getTime() - new Date(post.publishedAt).getTime() > 86_400_000 ? post.updatedAt : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm">
        <Link href={`/${type}`} className="inline-flex items-center gap-1 text-muted hover:text-fg">
          <ChevronLeft className="size-4" aria-hidden /> {LABEL[type]}
        </Link>
      </nav>
      <article>
        <header>
          <Link href={`/${type}?category=${encodeURIComponent(post.category)}`} className="text-sm font-medium text-primary hover:underline">
            {post.category}
          </Link>
          <h1 className="mt-2 font-display text-[1.75rem] font-semibold leading-tight tracking-tight sm:text-4xl">{post.title}</h1>
          <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{post.excerpt}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <time dateTime={post.publishedAt}>{formatDateIST(post.publishedAt)}</time>
            <span aria-hidden>·</span>
            <span>{post.readingMinutes} min read</span>
            {updated && (
              <>
                <span aria-hidden>·</span>
                <span>
                  Updated <time dateTime={updated}>{formatDateIST(updated)}</time>
                </span>
              </>
            )}
          </div>
        </header>
        <CoverArt post={post} eager sizes="(min-width: 768px) 720px, 100vw" className="mt-6 aspect-video rounded-xl border" />
        <div className="rich-text mt-8" dangerouslySetInnerHTML={{ __html: cleanRichText(post.content) }} />
        <footer className="mt-10 border-t border-border pt-5">
          <ShareButtons url={url} title={post.title} />
        </footer>
      </article>
      <section aria-labelledby="related-heading" className="mt-12">
        <h2 id="related-heading" className="mb-4 font-display text-xl font-semibold tracking-tight sm:text-2xl">
          More {type === "news" ? "news" : "from the blog"}
        </h2>
        <Related post={post} />
      </section>
    </div>
  );
}
