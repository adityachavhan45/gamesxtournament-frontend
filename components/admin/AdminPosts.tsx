"use client";

import Link from "next/link";
import { useState } from "react";
import { BookOpen, ExternalLink, Newspaper, Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useNow } from "@/hooks/useNow";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { formatDateIST } from "@/lib/format";
import { postImage } from "@/lib/images";
import { postPath } from "@/lib/paths";
import type { Post, PostType } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Photo } from "@/components/ui/Photo";
import { SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { AdminPageHeader } from "./AdminShell";
import { ConfirmDialog } from "./ConfirmDialog";

/** Labels and admin URLs for each post type. */
export const POST_TYPE_META: Record<PostType, { title: string; one: string; adminPath: string; description: string }> = {
  blog: { title: "Blog", one: "blog post", adminPath: "/admin/blog", description: "Guides, tips and articles shown on /blog." },
  news: { title: "News", one: "news post", adminPath: "/admin/news", description: "Announcements and updates shown on /news and the home page." },
};

export function PublishSwitch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-50 ${checked ? "bg-success" : "bg-border"}`}
    >
      <span className={`inline-block size-5 rounded-full bg-fg transition ${checked ? "translate-x-5.5" : "translate-x-0.5"}`} />
    </button>
  );
}

/** Published, scheduled (published with a future date) or draft. */
function PostStatus({ post }: { post: Post }) {
  const now = useNow();
  if (!post.published) return <Badge tone="neutral">Draft</Badge>;
  if (new Date(post.publishedAt).getTime() > now) return <Badge tone="warning">Scheduled</Badge>;
  return <Badge tone="success">Live</Badge>;
}

export function AdminPosts({ type }: { type: PostType }) {
  const meta = POST_TYPE_META[type];
  const Icon = type === "news" ? Newspaper : BookOpen;
  const toast = useToast();
  const [deleting, setDeleting] = useState<Post | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  useResetOnHide(() => setDeleting(null));
  const { data, initialLoading, refetch, setData } = useApi(() => adminApi.listPosts(type), `admin-posts:${type}`);
  const items = data ?? [];
  const newHref = `${meta.adminPath}/new`;

  async function togglePublish(p: Post, published: boolean) {
    setBusyId(p.id);
    try {
      const saved = await adminApi.setPostPublished(type, p.id, published);
      setData((list) => (list ?? []).map((x) => (x.id === p.id ? { ...x, published: saved.published } : x)));
      toast.success(published ? "Published" : "Moved to drafts", p.title);
    } catch (e) {
      toast.error("Couldn't update post", e instanceof Error ? e.message : undefined);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <AdminPageHeader
        title={meta.title}
        description={meta.description}
        action={
          <LinkButton href={newHref}>
            <Plus className="size-4" aria-hidden /> New {meta.one}
          </LinkButton>
        }
      />
      {initialLoading ? (
        <SkeletonList count={6} className="space-y-2" itemClassName="h-14" />
      ) : !items.length ? (
        <EmptyState icon={<Icon className="size-6" />} title={`No ${meta.one}s yet`} description="Write the first one. It shows on the site once you publish it." action={<LinkButton href={newHref}>Write a {meta.one}</LinkButton>} />
      ) : (
        <Table caption={meta.title} labels={["Post", "Category", "Date (IST)", "Status", "Published", "Actions"]}>
          <THead>
            <tr>
              <TH>Post</TH>
              <TH>Category</TH>
              <TH>Date (IST)</TH>
              <TH>Status</TH>
              <TH>Published</TH>
              <TH className="text-right">Actions</TH>
            </tr>
          </THead>
          <TBody>
            {items.map((p) => (
              <TR key={p.id}>
                <TD className="max-w-sm">
                  <div className="flex items-center gap-3">
                    <Photo image={postImage(p)} sizes="64px" decorative className="aspect-video w-16 shrink-0 rounded-md" />
                    <div className="min-w-0">
                      <Link href={`${meta.adminPath}/${p.id}`} className="line-clamp-2 font-medium hover:text-primary">
                        {p.title}
                      </Link>
                      <p className="truncate text-xs text-muted">{postPath(p)}</p>
                    </div>
                  </div>
                </TD>
                <TD>{p.category}</TD>
                <TD className="whitespace-nowrap text-muted">{formatDateIST(p.publishedAt)}</TD>
                <TD>
                  <PostStatus post={p} />
                </TD>
                <TD>
                  <PublishSwitch checked={p.published} disabled={busyId === p.id} label={`Published: ${p.title}`} onChange={(v) => togglePublish(p, v)} />
                </TD>
                <TD>
                  <div className="flex justify-end gap-1">
                    {p.published && (
                      <LinkButton href={postPath(p)} target="_blank" rel="noopener" variant="ghost" size="sm" aria-label={`View ${p.title} on the site`}>
                        <ExternalLink className="size-4" aria-hidden />
                      </LinkButton>
                    )}
                    <LinkButton href={`${meta.adminPath}/${p.id}`} variant="ghost" size="sm" aria-label={`Edit ${p.title}`}>
                      <Pencil className="size-4" aria-hidden />
                    </LinkButton>
                    <Button variant="ghost" size="sm" aria-label={`Delete ${p.title}`} onClick={() => setDeleting(p)}>
                      <Trash2 className="size-4 text-danger" aria-hidden />
                    </Button>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
      <ConfirmDialog
        open={!!deleting}
        title={`Delete ${meta.one}?`}
        description={
          <>
            <strong className="text-fg">{deleting?.title}</strong> and its uploaded images will be permanently deleted. To hide it instead, switch off Published.
          </>
        }
        confirmLabel="Delete post"
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await adminApi.deletePost(type, deleting.id);
            toast.success("Post deleted");
            refetch();
          } catch (e) {
            toast.error("Couldn't delete post", e instanceof Error ? e.message : undefined);
          }
        }}
      />
    </>
  );
}
