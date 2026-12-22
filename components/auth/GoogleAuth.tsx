"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import type { User } from "@/lib/types";
import { safeNext } from "./AuthCard";
import { GoogleButton } from "./GoogleButton";

/**
 * Player login AND sign-up: Google only. The backend verifies the Google token and saves the player
 * in the `players` table (new account on first login). Phone, IGN and game IDs are added on the profile page.
 */
export function GoogleAuth({ mode }: { mode: "login" | "register" }) {
  const params = useSearchParams();
  const router = useRouter();
  const { loginWithGoogle } = useAuth();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const next = safeNext(params.get("next"));

  function onSuccess(user: User) {
    toast.success(`Welcome, ${user.name.split(" ")[0]}!`);
    // New players (no phone/IGN yet) go to the profile page first to finish their details.
    const incomplete = !user.phone || !user.ign;
    router.replace(incomplete ? "/profile" : next.startsWith("/admin") ? "/dashboard" : next);
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      <GoogleButton onLogin={loginWithGoogle} onSuccess={onSuccess} onError={setError} label={mode === "register" ? "Sign up with Google" : "Continue with Google"} />
      <p className="text-center text-xs text-muted">
        {mode === "register" ? "We'll create your account from your Google profile." : "New here? Your account is created on your first Google login."}
      </p>
    </div>
  );
}
