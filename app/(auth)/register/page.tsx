import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { GoogleAuth } from "@/components/auth/GoogleAuth";
import { Skeleton } from "@/components/ui/Skeleton";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = staticMetadata({
  title: "Create Your Free Account",
  description: "Sign up free with Google to join daily esports tournaments on GamesX Tournaments, save your game IDs and track your matches. Players must be 18+.",
  path: "/register",
});

const JSON_LD = staticPageJsonLd({
  path: "/register",
  name: "Create your GamesX Tournaments account",
  description: "Free sign-up with Google for players aged 18 and above.",
  breadcrumb: [{ name: "Create account", path: "/register" }],
});

export default function RegisterPage() {
  return (
    <>
      <JsonLd data={JSON_LD} />
      <AuthCard
      title="Create your account"
      subtitle="It's free. You must be 18+ to play."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <Suspense fallback={<Skeleton className="h-24 w-full" />}>
        <GoogleAuth mode="register" />
      </Suspense>
    </AuthCard>
    </>
  );
}
