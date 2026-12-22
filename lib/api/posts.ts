import { api, orNull, query, seg } from "./http";
import type { Paginated, Post, PostType } from "../types";

/** Public blog and news from the backend. Only published posts whose publish time has come are returned. */

export interface PostListParams {
  type: PostType;
  category?: string;
  page?: number;
  pageSize?: number;
}

export async function list({ type, category, page = 1, pageSize = 6 }: PostListParams): Promise<Paginated<Post>> {
  return api<Paginated<Post>>(`/posts/${type}${query({ category, page, pageSize })}`);
}

export async function categories(type: PostType): Promise<string[]> {
  return (await api<{ categories: string[] }>(`/posts/${type}/categories`)).categories;
}

export async function latest(type: PostType, count = 3): Promise<Post[]> {
  return (await api<{ posts: Post[] }>(`/posts/${type}/latest${query({ count })}`)).posts;
}

export async function getBySlug(type: PostType, slug: string): Promise<Post | null> {
  return (await orNull(api<{ post: Post }>(`/posts/${type}/${seg(slug)}`)))?.post ?? null;
}

export async function related(post: Pick<Post, "type" | "slug">, count = 3): Promise<Post[]> {
  return (await orNull(api<{ posts: Post[] }>(`/posts/${post.type}/${seg(post.slug)}/related${query({ count })}`)))?.posts ?? [];
}
