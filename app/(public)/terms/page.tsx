import type { Metadata } from "next";
import Link from "next/link";
import { LegalLayout, Edit, type LegalSection } from "@/components/legal/LegalLayout";
import { CompanyDetails, GrievanceOfficer, LAST_UPDATED } from "@/components/legal/company";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = staticMetadata({
  title: "Terms & Conditions",
  description: "Terms for using GamesX Tournaments: 18+ eligibility, skill-only tournaments with no betting, entry fees, prizes, TDS, account rules and dispute resolution.",
  path: "/terms",
});

const sections: LegalSection[] = [
  { id: "about", title: "About these Terms", body: <><p>These Terms &amp; Conditions (&quot;Terms&quot;) govern your access to and use of the GamesX Tournaments website and services (&quot;Platform&quot;), operated by <Edit>Registered company name</Edit> (&quot;GamesX Tournaments&quot;, &quot;we&quot;, &quot;us&quot;). By creating an account or joining a tournament, you agree to these Terms, our <Link href="/privacy" className="text-primary underline">Privacy Policy</Link>, <Link href="/refund-policy" className="text-primary underline">Refund Policy</Link> and <Link href="/fair-play" className="text-primary underline">Fair Play Policy</Link>.</p></> },
  { id: "eligibility", title: "Eligibility", body: <ul><li>You must be at least 18 years old and a resident of India.</li><li>You must hold a valid, unbanned account on the game you register for and comply with that game publisher&apos;s terms.</li><li>You must not be a resident of any Indian state where participation in online skill-based competitions with entry fees is prohibited by law. Such states are listed here: <Edit>list of restricted states, if any</Edit>.</li><li>One person may hold only one GamesX Tournaments account.</li></ul> },
  { id: "nature", title: "Nature of Tournaments: Skill Only, No Betting", body: <><p>All tournaments on GamesX Tournaments are games of skill. Outcomes depend on the players&apos; own in-game performance (kills, placement and team play).</p><ul><li>Participants pay a fixed <strong>entry fee</strong> to take part in a tournament. Some tournaments are free.</li><li>Prize money is pre-announced and is awarded <strong>solely on performance</strong> as per the published points system and prize breakup.</li><li>GamesX Tournaments does <strong>not</strong> offer or permit betting, wagering, staking, gambling, fantasy predictions, or any wager on the outcome of a match, by participants or by third parties.</li><li>Entry fees are not stakes. Entry fees are payment for the organising service and access to the tournament.</li></ul></> },
  { id: "account", title: "Your Account", body: <ul><li>Provide accurate information, including your name, mobile number and in-game IDs (IGN and UID).</li><li>Keep your password confidential. You are responsible for all activity on your account.</li><li>We may verify your identity (including KYC) before releasing prizes above thresholds set by law or by us.</li></ul> },
  { id: "registration", title: "Tournament Registration", body: <ul><li>A slot is confirmed only after successful payment of the entry fee (or confirmation for free tournaments).</li><li>Team and player details cannot be changed after registration unless the tournament page says otherwise.</li><li>Room ID and password are shared with registered teams on the tournament page approximately 15 minutes before start. Sharing these with non-registered players is prohibited.</li><li>Failing to join the room on time does not entitle you to a refund.</li></ul> },
  { id: "prizes", title: "Prizes and Payouts", body: <ul><li>Results are published on the leaderboard after the match and after fair-play review.</li><li>Prizes are credited to your verified bank account or UPI ID, usually within 48 hours of results being final.</li><li>Tax Deducted at Source (TDS) and other applicable taxes are deducted as per the Income-tax Act, 1961 and applicable rules.</li><li>Prize money for a disqualified team may be withheld and redistributed to the next eligible teams.</li></ul> },
  { id: "conduct", title: "Code of Conduct", body: <p>You agree to follow our <Link href="/fair-play" className="text-primary underline">Fair Play Policy</Link>. Cheating, hacking, emulator use where not allowed, teaming, abusive behaviour, account sharing and impersonation are prohibited and may lead to disqualification, forfeiture of prizes and permanent bans.</p> },
  { id: "ip", title: "Intellectual Property", body: <p>All game titles, logos and trademarks (including BGMI, Free Fire MAX, Valorant, Call of Duty: Mobile, Clash Royale and eFootball) belong to their respective publishers. GamesX Tournaments is an independent organiser and is not affiliated with, endorsed or sponsored by any game publisher. All GamesX Tournaments branding and content belong to GamesX Tournaments.</p> },
  { id: "liability", title: "Limitation of Liability", body: <p>We are not responsible for losses caused by game server issues, internet outages, device problems, or actions of game publishers. To the maximum extent permitted by law, our total liability to you for any claim is limited to the entry fee paid for the tournament in question.</p> },
  { id: "termination", title: "Suspension and Termination", body: <p>We may suspend or terminate accounts that breach these Terms. You may delete your account at any time by contacting support; pending prize payouts will be processed subject to verification.</p> },
  { id: "law", title: "Governing Law and Disputes", body: <p>These Terms are governed by the laws of India. Courts at <Edit>city</Edit> shall have exclusive jurisdiction. Please first raise any dispute with our Grievance Officer.</p> },
  { id: "changes", title: "Changes", body: <p>We may update these Terms. Material changes will be notified on the Platform. Continued use after changes means you accept the updated Terms.</p> },
  { id: "contact", title: "Contact and Grievances", body: <><CompanyDetails /><p className="mt-3 font-semibold">Grievance Officer</p><GrievanceOfficer /></> },
];

export default function TermsPage() {
  return (
    <>
      <JsonLd data={staticPageJsonLd({ path: "/terms", name: "Terms & Conditions", description: "Terms for using GamesX Tournaments: 18+ eligibility, skill-only tournaments with no betting, entry fees, prizes, TDS, account rules and dispute resolution.", breadcrumb: [{ name: "Terms & Conditions", path: "/terms" }], dateModified: LAST_UPDATED })} />
      <LegalLayout title="Terms & Conditions" lastUpdated={LAST_UPDATED} intro={<p>Please read these Terms carefully. GamesX Tournaments hosts skill-based esports tournaments for players aged 18+ in India.</p>} sections={sections} />
    </>
  );
}
