import type { Metadata } from "next";
import { LegalLayout, Edit, type LegalSection } from "@/components/legal/LegalLayout";
import { CompanyDetails, LAST_UPDATED } from "@/components/legal/company";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = staticMetadata({
  title: "Refund Policy",
  description: "When GamesX Tournaments refunds entry fees: full refunds for cancelled tournaments, how refunds reach your wallet, timelines and how to raise a request.",
  path: "/refund-policy",
});

const sections: LegalSection[] = [
  { id: "overview", title: "Overview", body: <p>Entry fees pay for organising a skill-based tournament. Once a tournament starts, fees are generally non-refundable. Full refunds are given in the situations listed below.</p> },
  { id: "eligible", title: "Full Refund Situations", body: <ul><li>The tournament is <strong>cancelled</strong> by GamesX Tournaments for any reason.</li><li>The start time is <strong>rescheduled by more than 2 hours</strong> and you request a refund before the new start time.</li><li>Your payment was debited but your slot was <strong>not confirmed</strong> (failed or duplicate payment).</li><li>You cancel your registration at least <strong>2 hours before the start time</strong>.</li></ul> },
  { id: "not-eligible", title: "No Refund Situations", body: <ul><li>You fail to join the custom room on time, or face personal internet/device issues.</li><li>You are disqualified for breaching the Fair Play Policy.</li><li>You entered incorrect IGN/UID details.</li><li>The match is played as scheduled but results are not in your favour.</li></ul> },
  { id: "process", title: "How Refunds Are Processed", body: <ul><li>Automatic refunds (cancellations, failed payments) are initiated within 24 hours.</li><li>Refunds go back to the original payment method. Banks may take 5–7 working days to reflect the amount.</li><li>Track refunds under Dashboard → Transactions.</li></ul> },
  { id: "request", title: "Requesting a Refund", body: <p>Use the Contact page or email <Edit>support email</Edit> with your registered email, tournament name and transaction ID.</p> },
  { id: "contact", title: "Contact", body: <CompanyDetails /> },
];

export default function RefundPolicyPage() {
  return (
    <>
      <JsonLd data={staticPageJsonLd({ path: "/refund-policy", name: "Refund Policy", description: "When GamesX Tournaments refunds entry fees: full refunds for cancelled tournaments, how refunds reach your wallet, timelines and how to raise a request.", breadcrumb: [{ name: "Refund Policy", path: "/refund-policy" }], dateModified: LAST_UPDATED })} />
      <LegalLayout title="Refund Policy" lastUpdated={LAST_UPDATED} sections={sections} />
    </>
  );
}
