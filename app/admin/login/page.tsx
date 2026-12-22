import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Admin login",
  description: "Sign in to the GamesX Tournaments admin panel.",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-7">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="size-5" aria-hidden />
            <span className="text-sm font-medium">Admin panel</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Admin login</h1>
          <p className="mt-1 text-sm text-muted">For the admin team only. Players log in on the main site.</p>
          <div className="mt-6">
            <Suspense fallback={<Skeleton className="h-64 w-full" />}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-muted">
          <Link href="/" className="text-primary hover:underline">
            Back to site
          </Link>
        </p>
      </div>
    </main>
  );
}
