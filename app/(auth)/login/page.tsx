import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { GoogleAuth } from "@/components/auth/GoogleAuth";
import { Skeleton } from "@/components/ui/Skeleton";
import { staticMetadata } from "@/lib/seo/staticPage";

export const metadata: Metadata = staticMetadata({
  title: "Login",
  description: "Log in to GamesX Tournaments with Google to join tournaments and view your matches.",
  path: "/login",
  noindex: true,
});

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to join tournaments and get room details."
      footer={
        <>
          New to GamesX Tournaments?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={<Skeleton className="h-24 w-full" />}>
        <GoogleAuth mode="login" />
      </Suspense>
    </AuthCard>
  );
}
