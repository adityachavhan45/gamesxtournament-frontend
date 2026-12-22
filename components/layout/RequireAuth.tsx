"use client";

import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/types";
import { Skeleton } from "@/components/ui/Skeleton";

interface RequireAuthProps {
  children: ReactNode;
  /** Allowed roles; omit to allow any logged-in user. */
  roles?: Role[];
}

function GuardFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-8" role="status" aria-label="Checking access">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

function Guard({ children, roles }: RequireAuthProps) {
  const { ready, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const allowed = !!user && !user.banned && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (ready && !allowed) {
      const adminArea = !!roles?.some((r) => r === "admin" || r === "super_admin");
      router.replace(`${adminArea ? "/admin/login" : "/login"}?next=${encodeURIComponent(pathname)}`);
    }
  }, [ready, allowed, roles, pathname, router]);

  if (!ready || !allowed) return <GuardFallback />;
  return <>{children}</>;
}

/** Client-side guard: redirects to /login (or /admin/login for admin roles) when not allowed. */
export function RequireAuth(props: RequireAuthProps) {
  return (
    <Suspense fallback={<GuardFallback />}>
      <Guard {...props} />
    </Suspense>
  );
}
