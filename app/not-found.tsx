import { Ghost } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <SiteShell>
      <section className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
        <Ghost className="size-14 text-primary" aria-hidden />
        <p className="mt-4 font-display text-6xl font-semibold tracking-tight text-primary">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight">You dropped outside the map</h1>
        <p className="mt-2 text-muted">The page you are looking for doesn&apos;t exist or was moved.</p>
        <div className="mt-6 flex gap-3">
          <LinkButton href="/">Back to home</LinkButton>
          <LinkButton href="/tournaments" variant="outline">
            Browse tournaments
          </LinkButton>
        </div>
      </section>
    </SiteShell>
  );
}
