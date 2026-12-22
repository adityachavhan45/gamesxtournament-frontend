import type { Metadata } from "next";
import { NewPost } from "@/components/admin/PostEditor";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "New blog post",
  description: "Write a new blog post.",
  openGraph: { title: "New blog post · Admin | GamesX Tournaments" },
  twitter: { title: "New blog post · Admin | GamesX Tournaments" },
};

export default function NewBlogPostPage() {
  return (
    <AdminGuard>
      <NewPost type="blog" />
    </AdminGuard>
  );
}
