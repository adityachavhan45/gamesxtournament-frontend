import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/lib/api";
import { EditPost, PostEditorSkeleton } from "@/components/admin/PostEditor";
import { AdminGuard } from "@/components/admin/AdminGuard";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return seo.postIds().map((id) => ({ id }));
}

export const metadata: Metadata = {
  title: "Edit blog post",
  description: "Edit a blog post.",
  openGraph: { title: "Edit blog post · Admin | GamesX Tournaments" },
  twitter: { title: "Edit blog post · Admin | GamesX Tournaments" },
};

export default function EditBlogPostPage({ params }: Props) {
  return (
    <AdminGuard>
      <Suspense fallback={<PostEditorSkeleton />}>
        <EditPost type="blog" params={params} />
      </Suspense>
    </AdminGuard>
  );
}
