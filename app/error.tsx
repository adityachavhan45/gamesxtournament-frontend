"use client";

import { AlertOctagon, Loader2 } from "lucide-react";
import { Button, LinkButton } from "@/components/ui/Button";
import { useReloadOnce } from "@/hooks/useReloadOnce";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // A tab left open across a deploy can crash on the old code: reload once to get the new build.
  if (useReloadOnce(error))
    return (
      <section className="flex flex-1 items-center justify-center py-24" aria-busy="true">
        <Loader2 className="size-8 animate-spin text-muted" aria-label="Loading" />
      </section>
    );
  return (
    <section className="mx-auto flex max-w-lg flex-1 flex-col items-center px-4 py-24 text-center" role="alert">
      <AlertOctagon className="size-14 text-danger" aria-hidden />
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-2 text-muted">{error.message || "An unexpected error occurred. Please try again."}</p>
      {error.digest && <p className="mt-1 text-xs text-muted">Ref: {error.digest}</p>}
      <div className="mt-6 flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <LinkButton href="/" variant="outline">
          Go home
        </LinkButton>
      </div>
    </section>
  );
}
