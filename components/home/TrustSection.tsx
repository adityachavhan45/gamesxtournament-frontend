import Link from "next/link";
import { IMAGES } from "@/lib/images";
import { Photo } from "@/components/ui/Photo";
import { ArrowUpRight, Headset, Lock, Scale, ShieldCheck, Wallet, FileCheck2 } from "lucide-react";

const POINTS = [
  { icon: Lock, title: "Payments", text: "Entry fees are paid through a payment gateway using UPI, cards or net banking. Your card details are not stored on our servers." },
  { icon: Wallet, title: "Prize payouts", text: "Winnings go to your UPI ID or bank account after results are verified. TDS is deducted where the law requires it." },
  { icon: Scale, title: "Skill-based only", text: "The entry fee and prize split are fixed before the match. Only your team's result decides the prize. There is no betting or wagering." },
  { icon: ShieldCheck, title: "Fair play", text: "Results are checked before prizes are released. Teams caught cheating are disqualified and the prize moves to the next eligible team." },
  { icon: Headset, title: "Support", text: "Questions or complaints can be raised from the Contact page. Grievance details are listed in our Privacy Policy." },
  { icon: FileCheck2, title: "Public policies", text: "Our Terms, Refund and Fair Play policies are open to read, so you know the rules before you register." },
];

const POLICIES = [
  { href: "/terms", label: "Terms" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/fair-play", label: "Fair Play" },
];

export function TrustSection() {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      {/* photo panel */}
      <div className="relative isolate flex min-h-72 flex-col justify-end overflow-hidden rounded-xl border border-border sm:min-h-80">
        <div className="absolute inset-0 -z-10">
          <Photo image={IMAGES.trust} sizes="(min-width: 1024px) 40vw, 100vw" className="h-full w-full" imgClassName="opacity-80" />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-bg via-bg/70 to-bg/10" aria-hidden />

        <div className="p-5 sm:p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary ring-1 ring-primary/25">
            <ShieldCheck className="size-3.5" aria-hidden />
            Before you join
          </span>
          <p className="mt-3 font-display text-xl font-semibold tracking-tight sm:text-2xl">Know the rules before you join.</p>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-fg/75">Points system, prize split and refund terms are listed on each tournament page.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {POLICIES.map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg/60 px-3 py-1.5 text-xs font-medium text-fg backdrop-blur transition-colors hover:border-primary/50 hover:text-primary"
                >
                  {p.label}
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* points */}
      <ul className="grid gap-3 sm:grid-cols-2">
        {POINTS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="group rounded-xl border border-border bg-surface p-4 transition-colors hover:border-muted/40 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20" aria-hidden>
                <Icon className="size-4.5" />
              </span>
              <h3 className="font-medium">{title}</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
