import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Post } from "@/lib/types";
import { cn, formatDateIST } from "@/lib/format";
import { postPath } from "@/lib/paths";
import { Skeleton } from "@/components/ui/Skeleton";
import { CoverArt } from "./CoverArt";

export function PostCard({ post, featured = false, eager, priority }: { post: Post; featured?: boolean; eager?: boolean; priority?: boolean }) {
  const href = postPath(post);
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-muted/40",
        featured && "md:grid md:grid-cols-2",
      )}
    >
      <CoverArt post={post} eager={eager} priority={priority} sizes={featured ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 640px) 50vw, 100vw"} className={cn("aspect-video", featured && "md:aspect-auto md:h-full md:min-h-64 md:border-b-0 md:border-r")} />
      <div className={cn("flex flex-1 flex-col p-5", featured && "sm:p-7")}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
        <span className="font-medium text-primary">{post.category}</span>
        <span aria-hidden>·</span>
        <time dateTime={post.publishedAt}>{formatDateIST(post.publishedAt)}</time>
        <span aria-hidden>·</span>
        <span>{post.readingMinutes} min read</span>
        {featured && <span className="ml-auto rounded-md border border-border px-2 py-0.5 text-[11px]">Featured</span>}
      </div>
      <h3 className={cn("mt-3 font-display font-semibold leading-snug tracking-tight", featured ? "text-2xl sm:text-3xl" : "text-lg")}>
        <Link href={href} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none">
          {post.title}
        </Link>
      </h3>
      <p className={cn("mt-2 text-sm leading-relaxed text-muted", featured ? "max-w-2xl sm:text-base" : "line-clamp-3")}>{post.excerpt}</p>
      <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted">
        <span>By {post.author}</span>
        <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
      </div>
      </div>
    </article>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface" aria-hidden>
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="space-y-3 p-5">
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}
