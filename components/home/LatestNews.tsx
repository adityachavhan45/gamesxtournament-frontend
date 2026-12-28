"use client";

import { Newspaper } from "lucide-react";
import { postsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, LATEST_NEWS_COUNT } from "@/lib/api/cacheKeys";
import { PostCard, PostCardSkeleton } from "@/components/blog/PostCard";
import { EmptyState } from "@/components/ui/EmptyState";

export function LatestNews() {
  const { data, initialLoading } = useApi(() => postsApi.latest("news", LATEST_NEWS_COUNT), "latest-news", { cacheKey: cacheKeys.latestPosts("news", LATEST_NEWS_COUNT) });
  if (initialLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading news">
        {[0, 1, 2].map((i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (!data?.length) return <EmptyState icon={<Newspaper className="size-6" />} title="No news yet" />;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}
