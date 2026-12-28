"use client";

import "./globals.css";
import { useReloadOnce } from "@/hooks/useReloadOnce";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // A tab left open across a deploy can crash on the old code: reload once to get the new build.
  const reloading = useReloadOnce(error);
  return (
    <html lang="en-IN">
      <body className="flex min-h-screen items-center justify-center bg-bg p-6 text-fg">
        {reloading ? null : (
          <div className="text-center" role="alert">
            <h1 className="text-3xl font-semibold">GamesX Tournaments is having trouble</h1>
            <p className="mt-2 text-muted">Please try again in a moment.</p>
            <button type="button" onClick={reset} className="mt-6 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-fg">
              Retry
            </button>
          </div>
        )}
      </body>
    </html>
  );
}
