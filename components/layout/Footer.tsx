import Link from "next/link";
import { Logo } from "./Logo";

/** Static (no Date.now at render, cacheComponents prerender). Update yearly. */
const COPYRIGHT_YEAR = 2026;

const LEGAL = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/fair-play", label: "Fair Play" },
];

const COMPANY = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/blog", label: "Blog" },
  { href: "/news", label: "News" },
];

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15V9l5.2 3-5.2 3Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9 0 13.6.3 18.1a19.9 19.9 0 0 0 6 3l1.3-2.1a13 13 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12 0l.5.4a12.6 12.6 0 0 1-2 1l1.3 2.1a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8.5 15.3c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Zm7 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Z" />
    </svg>
  );
}

const SOCIAL = [
  { href: "https://youtube.com", label: "YouTube", icon: <YoutubeIcon /> },
  { href: "https://instagram.com", label: "Instagram", icon: <InstagramIcon /> },
  { href: "https://discord.com", label: "Discord", icon: <DiscordIcon /> },
];

const PLAY = [
  { href: "/tournaments", label: "All tournaments" },
  { href: "/tournaments?status=live", label: "Live now" },
  { href: "/dashboard", label: "My matches" },
  { href: "/register", label: "Create account" },
  { href: "/download", label: "Download App" },
];

function LinkList({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg/90">{title}</h2>
      <ul className="space-y-2 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block py-0.5 text-muted transition-colors hover:text-fg">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-bg pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-10 sm:py-12 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-x-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        {/* brand: full row on phones, first column from tablet up */}
        <div className="col-span-2 space-y-4 md:col-span-1">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            An independent esports tournament organiser for mobile and PC games, based in India.
          </p>
          <ul className="flex gap-2" aria-label="Social media">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GamesX Tournaments on ${s.label}`}
                  className="flex size-9 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-muted/50 hover:text-fg"
                >
                  {s.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <LinkList title="Play" links={PLAY} />
        <LinkList title="Company" links={COMPANY} />
      </div>

      <div className="border-t border-border">
        <div className="mx-auto max-w-6xl space-y-3 px-4 py-5 text-xs leading-relaxed text-muted">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>© {COPYRIGHT_YEAR} GamesX Tournaments. All rights reserved.</p>
            <nav aria-label="Legal">
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {LEGAL.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-fg">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <p className="text-muted/70">
            Game names and trademarks belong to their respective owners. GamesX Tournaments is not affiliated with or endorsed by any game publisher.
          </p>
        </div>
      </div>
    </footer>
  );
}
