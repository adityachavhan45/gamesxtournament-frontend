"use client";

import { Download, ShieldCheck, Smartphone } from "lucide-react";
import { latestAppRelease } from "@/lib/api/appRelease";
import { useApi } from "@/hooks/useApi";
import { formatDateIST } from "@/lib/format";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

const mb = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const STEPS = [
  "Tap Download APK and wait for the file to finish downloading.",
  "Open the downloaded file. If Android asks, allow your browser to “Install unknown apps”.",
  "Tap Install, then open gamesxtournament and log in with your GamesX account.",
];

export function DownloadApp() {
  const { data, initialLoading, error } = useApi(() => latestAppRelease(), "app-release");

  if (initialLoading) {
    return (
      <div className="space-y-4 rounded-xl border border-border bg-surface p-6">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-11 w-full sm:w-56" />
      </div>
    );
  }

  if (error || !data) {
    return <EmptyState icon={<Smartphone className="size-6" aria-hidden />} title={error ? "Couldn't load the app" : "The app is coming soon"} description={error ? "Please refresh the page and try again." : "Our Android app will be available here shortly."} />;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-surface p-6" aria-label="Download">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Smartphone className="size-4 text-primary" aria-hidden /> Android · Version {data.version} · {mb(data.size)}
        </p>
        <h2 className="mt-2 font-display text-xl font-semibold">gamesxtournament for Android</h2>
        <p className="mt-1 text-sm text-muted">Updated {formatDateIST(data.publishedAt)}</p>
        {data.notes && <p className="mt-3 whitespace-pre-line text-sm">{data.notes}</p>}
        <a href={data.url} download className={buttonClasses("primary", "lg", false, "mt-5 w-full sm:w-auto")}>
          <Download className="size-5" aria-hidden /> Download APK
        </a>
        <p className="mt-3 flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="size-4 text-success" aria-hidden /> Official app from GamesX Tournaments. Download it only from this page.
        </p>
      </section>
      <section className="rounded-xl border border-border bg-surface p-6" aria-labelledby="install-steps">
        <h2 id="install-steps" className="font-display text-lg font-semibold">
          How to install
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted">
          {STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-muted">Already installed? Installing a newer version updates the app and keeps you logged in.</p>
      </section>
    </div>
  );
}
