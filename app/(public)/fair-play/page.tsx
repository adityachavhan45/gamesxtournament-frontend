import type { Metadata } from "next";
import { LegalLayout, type LegalSection } from "@/components/legal/LegalLayout";
import { LAST_UPDATED } from "@/components/legal/company";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = staticMetadata({
  title: "Fair Play & Anti-Cheat Policy",
  description: "Anti-cheat rules for GamesX tournaments: banned hacks and emulators, device and team rules, how disputes are reviewed, and penalties up to permanent bans.",
  path: "/fair-play",
});

const sections: LegalSection[] = [
  { id: "principle", title: "Our Principle", body: <p>Every match on GamesX Tournaments must be decided by skill alone. We actively monitor tournaments and act on reports to keep lobbies fair.</p> },
  { id: "anti-cheat", title: "Anti-Cheat", body: <ul><li>Any hack, mod, script, aimbot, wallhack, ESP, macro, panel or modified game client is strictly prohibited.</li><li>Exploiting bugs or glitches (e.g. going under the map) is prohibited.</li><li>We review kill-feeds, spectator footage, player reports and account history. We may request a screen recording or device check.</li></ul> },
  { id: "devices", title: "Devices, Platforms and Software", body: <ul><li><strong>Mobile games</strong> (e.g. BGMI, Free Fire MAX, COD Mobile, Clash Royale) are mobile-only unless the tournament page explicitly allows emulators. Tablets are allowed; external triggers and controllers are not, unless stated.</li><li><strong>PC games</strong> (e.g. Valorant) must be played with the game&apos;s official anti-cheat running. Macros, scripts, cheat overlays and unauthorised third-party software are prohibited.</li><li><strong>Console and cross-platform games</strong> must be played on the platforms listed on the tournament page.</li><li>Each tournament page lists its platform. If in doubt, ask support before the match.</li></ul> },
  { id: "teams", title: "Team Rules", body: <ul><li>Only players listed during registration may play. Substitutes are allowed only if the tournament page says so, and must be added before the room is released.</li><li>Teaming with other squads, intentional feeding and stream sniping are prohibited.</li><li>Account sharing (playing on someone else&apos;s UID) leads to disqualification of the whole team.</li><li>Abusive, hateful or harassing behaviour towards players or staff is not tolerated.</li></ul> },
  { id: "room", title: "Room / Lobby Conduct", body: <ul><li>Join only with your registered IGN. Unknown players are kicked.</li><li>Do not share room or lobby details. Leaked rooms may be re-created and the leaking team disqualified.</li><li>Take your assigned slot if slot numbers are given.</li></ul> },
  { id: "disputes", title: "Disputes", body: <ul><li>Raise a dispute via the Contact page within <strong>30 minutes</strong> of the match ending, with screenshots or clips.</li><li>Our moderation team reviews evidence and responds within 24 hours. Prize payout for the match is held during review.</li><li>The decision of the tournament admin after review is final.</li></ul> },
  { id: "penalties", title: "Penalties and Bans", body: <><ul><li><strong>Warning</strong>: minor first-time violations (e.g. wrong slot).</li><li><strong>Disqualification</strong>: results voided and prize forfeited; no refund of entry fee.</li><li><strong>Temporary ban</strong>: 7 to 90 days for repeated or moderate violations.</li><li><strong>Permanent ban</strong>: cheating, account sharing, fraud or chargeback abuse. Linked accounts and devices may also be banned.</li></ul><p>Forfeited prize money is redistributed to the next eligible teams.</p></> },
  { id: "appeal", title: "Appeals", body: <p>You may appeal a ban once, within 7 days, through the Contact page. Include any evidence that supports your case.</p> },
];

export default function FairPlayPage() {
  return (
    <>
      <JsonLd data={staticPageJsonLd({ path: "/fair-play", name: "Fair Play Policy", description: "Anti-cheat rules for GamesX tournaments: banned hacks and emulators, device and team rules, how disputes are reviewed, and penalties up to permanent bans.", breadcrumb: [{ name: "Fair Play Policy", path: "/fair-play" }], dateModified: LAST_UPDATED })} />
      <LegalLayout title="Fair Play Policy" lastUpdated={LAST_UPDATED} intro={<p>No hacks. No emulators (unless allowed). No teaming. Play fair, win fair.</p>} sections={sections} />
    </>
  );
}
