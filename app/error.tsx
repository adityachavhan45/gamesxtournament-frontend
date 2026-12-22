"use client";

import { AlertOctagon } from "lucide-react";
import { Button, LinkButton } from "@/components/ui/Button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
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
