import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { IMAGES } from "@/lib/images";
import { Photo } from "@/components/ui/Photo";
import { Gamepad2, Scale, ShieldCheck, Users } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { Edit } from "@/components/legal/LegalLayout";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = staticMetadata({
  absoluteTitle: "About Us | GamesX Tournaments",
  description: "GamesX Tournaments is an Indian esports platform running daily skill-based custom-room tournaments for BGMI, Free Fire MAX, Valorant and more. 18+ only.",
  path: "/about",
});

const JSON_LD = staticPageJsonLd({
  type: "AboutPage",
  path: "/about",
  name: "About GamesX Tournaments",
  description: "Who runs GamesX Tournaments, how tournaments work and how we keep them fair.",
  breadcrumb: [{ name: "About", path: "/about" }],
});

const VALUES = [
  { icon: Gamepad2, title: "Built for players", text: "Daily lobbies at times that suit students and working gamers, with free tournaments for everyone to practise." },
  { icon: Scale, title: "Skill, not luck", text: "Fixed entry fees and pre-announced prizes based only on performance. No betting or wagering, ever." },
  { icon: ShieldCheck, title: "Fair play first", text: "Manual reviews, reports and strict bans keep cheaters out of our rooms." },
  { icon: Users, title: "Community", text: "From first-time squads to semi-pro teams, GamesX Tournaments is a place to grow and get noticed." },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={JSON_LD} />
    <PageHero image={IMAGES.about} eyebrow="About us" title="Esports tournaments, run properly." description="Organised lobbies, transparent scoring and prize money paid on time, for every game we host." />
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="font-display text-2xl font-semibold tracking-tight">About GamesX Tournaments</h2>
      <div className="mt-4 max-w-3xl space-y-3 text-fg/85">
        <p>
          GamesX Tournaments is an Indian esports platform that hosts daily tournaments across mobile and PC games: BGMI, Free Fire MAX, COD Mobile, Valorant, Clash Royale, eFootball and more, with new titles added regularly. We handle registrations, room details, scoring and
          payouts so players can focus on the game.
        </p>
        <p>
          GamesX Tournaments is operated by <Edit>Registered company name</Edit>, <Edit>city, state</Edit>. Participation is open to Indian residents aged 18 and above.
        </p>
      </div>
      <Photo image={IMAGES.stadium} sizes="(min-width: 1024px) 64rem, 100vw" className="mt-8 aspect-video rounded-xl border border-border sm:aspect-21/9" />
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-xl border border-border bg-surface p-5">
            <Icon className="size-7 text-primary" aria-hidden />
            <h2 className="mt-3 font-display text-xl font-semibold tracking-tight">{title}</h2>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap gap-3">
        <LinkButton href="/tournaments">Browse tournaments</LinkButton>
        <LinkButton href="/contact" variant="outline">
          Contact us
        </LinkButton>
      </div>
    </div>
    </>
  );
}
