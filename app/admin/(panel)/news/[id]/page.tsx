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
  title: "Edit news post",
  description: "Edit a news post.",
  openGraph: { title: "Edit news post · Admin | GamesX Tournaments" },
  twitter: { title: "Edit news post · Admin | GamesX Tournaments" },
};

export default function EditNewsPostPage({ params }: Props) {
  return (
    <AdminGuard>
      <Suspense fallback={<PostEditorSkeleton />}>
        <EditPost type="news" params={params} />
      </Suspense>
    </AdminGuard>
  );
}
