import type { Metadata } from "next";
import { AdminPosts } from "@/components/admin/AdminPosts";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Blog",
  description: "Manage blog posts.",
  openGraph: { title: "Blog · Admin | GamesX Tournaments" },
  twitter: { title: "Blog · Admin | GamesX Tournaments" },
};

export default function AdminBlogPage() {
  return (
    <AdminGuard>
      <AdminPosts type="blog" />
    </AdminGuard>
  );
}
