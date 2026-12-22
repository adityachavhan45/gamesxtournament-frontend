import type { Metadata } from "next";
import { LegalLayout, Edit, type LegalSection } from "@/components/legal/LegalLayout";
import { CompanyDetails, GrievanceOfficer, LAST_UPDATED } from "@/components/legal/company";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = staticMetadata({
  title: "Privacy Policy",
  description: "How GamesX Tournaments collects, uses, shares and protects your personal data, how long we keep it, and how to contact our Grievance Officer.",
  path: "/privacy",
});

const sections: LegalSection[] = [
  { id: "scope", title: "Scope", body: <p>This Privacy Policy explains how <Edit>Registered company name</Edit> (&quot;GamesX Tournaments&quot;) collects, uses, shares and protects personal data when you use our Platform. It is drafted with reference to the Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000 and rules made thereunder.</p> },
  { id: "collect", title: "Data We Collect", body: <ul><li><strong>Account data:</strong> name, email, mobile number, password (stored hashed), date-of-birth confirmation (18+).</li><li><strong>Gaming data:</strong> in-game names (IGN), game UIDs, team names, match results.</li><li><strong>Payment data:</strong> transaction IDs and status. Card/UPI details are processed by our payment partner; we do not store full card numbers.</li><li><strong>Payout/KYC data:</strong> bank account or UPI ID, PAN where required for TDS.</li><li><strong>Technical data:</strong> device, browser, IP address, cookies and usage logs for security and fraud prevention.</li></ul> },
  { id: "use", title: "How We Use Your Data", body: <ul><li>To create and manage your account and tournament registrations.</li><li>To process entry fees, refunds and prize payouts, and to comply with tax laws.</li><li>To enforce fair play, detect fraud and investigate disputes.</li><li>To send service messages (room details, results, payout status). Marketing messages are sent only with your consent and you can opt out anytime.</li></ul> },
  { id: "share", title: "Sharing", body: <><ul><li>Payment gateways and banks, to process payments and payouts.</li><li>Government or law-enforcement authorities when required by law.</li><li>Service providers (hosting, SMS/email) bound by confidentiality.</li><li>Public leaderboards show your team name, IGN and results, never your contact details.</li></ul><p>We do not sell your personal data.</p></> },
  { id: "retention", title: "Retention", body: <p>We keep account data while your account is active and for up to <Edit>number</Edit> years after closure where required for tax, legal or dispute purposes. Transaction records are retained as required by applicable law.</p> },
  { id: "rights", title: "Your Rights", body: <ul><li>Access, correct or update your personal data from your profile or by contacting us.</li><li>Request erasure of data that is no longer needed, subject to legal retention.</li><li>Withdraw consent for optional processing such as marketing.</li><li>Nominate another person to exercise your rights in case of death or incapacity.</li></ul> },
  { id: "security", title: "Security", body: <p>We use encryption in transit, hashed passwords, access controls and monitoring. No system is 100% secure; please use a strong unique password and report suspicious activity.</p> },
  { id: "cookies", title: "Cookies", body: <p>We use essential cookies/local storage to keep you logged in and remember preferences, and optional analytics cookies to improve the Platform.</p> },
  { id: "children", title: "Children", body: <p>GamesX Tournaments is only for users aged 18 or above. We do not knowingly collect data from anyone under 18. If you believe a minor has registered, contact us and we will delete the account.</p> },
  { id: "contact", title: "Contact and Grievance Officer", body: <><CompanyDetails /><p className="mt-3 font-semibold">Grievance Officer</p><GrievanceOfficer /><p className="mt-3">We aim to acknowledge complaints within 24 hours and resolve them within 15 days.</p></> },
];

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={staticPageJsonLd({ path: "/privacy", name: "Privacy Policy", description: "How GamesX Tournaments collects, uses, shares and protects your personal data, how long we keep it, and how to contact our Grievance Officer.", breadcrumb: [{ name: "Privacy Policy", path: "/privacy" }], dateModified: LAST_UPDATED })} />
      <LegalLayout title="Privacy Policy" lastUpdated={LAST_UPDATED} sections={sections} />
    </>
  );
}
