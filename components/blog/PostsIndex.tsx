"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { postsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, POSTS_PAGE_SIZE } from "@/lib/api/cacheKeys";
import { cn } from "@/lib/format";
import type { PostType } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { PostCard, PostCardSkeleton } from "./PostCard";

/** Odd on purpose: page 1 shows the newest post as "featured", leaving an even number for the 2-column grid. */
const PAGE_SIZE = POSTS_PAGE_SIZE;

function hrefWith(pathname: string, params: URLSearchParams, changes: Record<string, string | null>) {
  const next = new URLSearchParams(params.toString());
  for (const [k, v] of Object.entries(changes)) {
    if (v === null) next.delete(k);
    else next.set(k, v);
  }
  const qs = next.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export function PostsIndexSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading posts">
      <Skeleton className="h-64 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function PostsIndex({ type }: { type: PostType }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const category = params.get("category") ?? undefined;
  const page = Math.max(1, Number(params.get("page")) || 1);

  const cats = useApi(() => postsApi.categories(type), `cats:${type}`, { cacheKey: cacheKeys.postCategories(type) });
  const featured = useApi(() => postsApi.latest(type, 1), `featured:${type}`, { cacheKey: cacheKeys.latestPosts(type, 1) });
  const list = useApi(() => postsApi.list({ type, category, page, pageSize: PAGE_SIZE }), `${type}:${category}:${page}`, { cacheKey: cacheKeys.postList(type, category, page, PAGE_SIZE) });

  const showFeatured = page === 1 && !category && !!featured.data?.[0];
  const featuredId = showFeatured ? featured.data![0].id : null;
  const items = list.data?.items.filter((p) => p.id !== featuredId) ?? [];

  return (
    <div className="space-y-6">
      <nav aria-label="Categories" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4">
        {[{ label: "All", value: null as string | null }, ...(cats.data ?? []).map((c) => ({ label: c, value: c }))].map((c) => {
          const active = (c.value ?? undefined) === category;
          return (
            <Link
              key={c.label}
              href={hrefWith(pathname, params, { category: c.value, page: null })}
              aria-current={active ? "page" : undefined}
              scroll={false}
              className={cn(
                "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition",
                active ? "border-primary bg-primary/15 text-primary" : "border-border text-muted hover:text-fg",
              )}
            >
              {c.label}
            </Link>
          );
        })}
      </nav>

      {list.initialLoading ? (
        <PostsIndexSkeleton />
      ) : !list.data?.total ? (
        <EmptyState icon={<FileText className="size-6" />} title="No posts here yet" description={category ? "Try another category." : "Check back soon."} />
      ) : (
        <>
          {showFeatured && (
            <section aria-label="Featured post">
              <PostCard post={featured.data![0]} featured eager />
            </section>
          )}
          {items.length > 0 && (
            <div className={cn("grid gap-4 sm:grid-cols-2", list.switching && "opacity-60")}>
              {items.map((p, i) => (
                <PostCard key={p.id} post={p} eager={!showFeatured && i < 2} priority={!showFeatured && i === 0} />
              ))}
            </div>
          )}
          {list.data.totalPages > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-center gap-2">
              <PageLink disabled={page <= 1} href={hrefWith(pathname, params, { page: page - 1 <= 1 ? null : String(page - 1) })} label="Previous page">
                <ChevronLeft className="size-4" />
              </PageLink>
              {Array.from({ length: list.data.totalPages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={hrefWith(pathname, params, { page: n === 1 ? null : String(n) })}
                  aria-current={n === list.data!.page ? "page" : undefined}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg border text-sm",
                    n === list.data!.page ? "border-primary bg-primary text-primary-fg" : "border-border hover:border-primary",
                  )}
                >
                  {n}
                </Link>
              ))}
              <PageLink disabled={page >= list.data.totalPages} href={hrefWith(pathname, params, { page: String(page + 1) })} label="Next page">
                <ChevronRight className="size-4" />
              </PageLink>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

function PageLink({ href, disabled, label, children }: { href: string; disabled: boolean; label: string; children: React.ReactNode }) {
  if (disabled)
    return (
      <span aria-disabled="true" aria-label={label} className="flex size-9 items-center justify-center rounded-lg border border-border text-muted/50">
        {children}
      </span>
    );
  return (
    <Link href={href} aria-label={label} className="flex size-9 items-center justify-center rounded-lg border border-border hover:border-primary">
      {children}
    </Link>
  );
}
