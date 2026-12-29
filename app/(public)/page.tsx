import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Section } from "@/components/home/Section";
import { GameSelector } from "@/components/home/GameSelector";
import { LiveNow } from "@/components/home/LiveNow";
import { UpcomingCarousel } from "@/components/home/UpcomingCarousel";
import { HowItWorks, STEPS } from "@/components/home/HowItWorks";
import { LatestNews } from "@/components/home/LatestNews";
import { Faq, FAQ } from "@/components/home/Faq";
import { StatsStrip } from "@/components/home/StatsStrip";
import { TrustSection } from "@/components/home/TrustSection";
import { AppBanner } from "@/components/home/AppBanner";
import { LiveBadge } from "@/components/ui/Badge";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqJsonLd, howToJsonLd, staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { ApiSeed } from "@/components/layout/ApiSeed";
import { cacheKeys, LATEST_NEWS_COUNT, LIVE_FILTERS, UPCOMING_FILTERS } from "@/lib/api/cacheKeys";
import type { SeedSpec } from "@/lib/server/apiSeed";

/** Data the home page sections show, sent with the page (the browser refreshes it right after). */
const HOME_SEED: readonly SeedSpec[] = [
  [cacheKeys.tournaments(UPCOMING_FILTERS), "tournaments"],
  [cacheKeys.tournaments(LIVE_FILTERS), "tournaments"],
  [cacheKeys.stats(), "stats"],
  [cacheKeys.gameCounts(), "counts"],
  [cacheKeys.latestPosts("news", LATEST_NEWS_COUNT), "posts"],
];

export const metadata: Metadata = staticMetadata({
  absoluteTitle: "GamesX Tournaments: Daily BGMI & Free Fire MAX Tournaments",
  description: "Join daily custom-room esports tournaments in India for BGMI, Free Fire MAX, Valorant and more. See entry fee, points system and prize split before you register. 18+.",
  path: "/",
});

const HOME_DESCRIPTION = "Daily skill-based custom-room esports tournaments in India for mobile and PC games, with the entry fee, points system and prize split shown before you register.";

const JSON_LD = staticPageJsonLd({
  path: "/",
  name: "GamesX Tournaments: Daily Esports Tournaments in India",
  description: HOME_DESCRIPTION,
  extra: [
    faqJsonLd("/", FAQ.map((q) => ({ question: q.title, answer: q.answer }))),
    howToJsonLd("/", "How to join a tournament on GamesX Tournaments", STEPS),
  ],
});

export default function HomePage() {
  return (
    <ApiSeed specs={HOME_SEED}>
      <JsonLd data={JSON_LD} />
      <Hero />
      <StatsStrip />
      <Section id="upcoming" title="Upcoming tournaments" subtitle="Sorted by start time. All times are in IST." action={{ href: "/tournaments", label: "View all" }}>
        <UpcomingCarousel />
      </Section>
      <Section
        id="live"
        title={
          <span className="flex items-center gap-3">
            Live now <LiveBadge />
          </span>
        }
        action={{ href: "/tournaments?status=live", label: "All live" }}
      >
        <LiveNow />
      </Section>
      <Section id="games" title="Games" subtitle="Pick a game to see its open lobbies." action={{ href: "/games", label: "All games" }}>
        <GameSelector />
      </Section>
      <Section id="how" title="How it works">
        <HowItWorks />
      </Section>
      <Section id="app" title="Get the app">
        <AppBanner />
      </Section>
      <Section id="trust" title="How we keep it fair" subtitle="Worth a read before you pay an entry fee.">
        <TrustSection />
      </Section>
      <Section id="news" title="Latest news" action={{ href: "/news", label: "All news" }}>
        <LatestNews />
      </Section>
      <Section id="faq" title="Frequently asked questions">
        <Faq />
      </Section>
    </ApiSeed>
  );
}
