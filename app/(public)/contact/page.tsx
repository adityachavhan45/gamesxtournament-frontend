import type { Metadata } from "next";
import { Clock, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/legal/ContactForm";
import { Edit } from "@/components/legal/LegalLayout";
import { PageHero } from "@/components/layout/PageHero";
import { IMAGES } from "@/lib/images";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = staticMetadata({
  absoluteTitle: "Contact Support | GamesX Tournaments",
  description: "Contact GamesX Tournaments support for payments, refunds, match disputes, account help or partnerships. Mon to Sat, 10 AM to 8 PM IST.",
  path: "/contact",
});

const JSON_LD = staticPageJsonLd({
  type: "ContactPage",
  path: "/contact",
  name: "Contact GamesX Tournaments",
  description: "Support for payments, refunds, match disputes, accounts and partnerships.",
  breadcrumb: [{ name: "Contact", path: "/contact" }],
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={JSON_LD} />
    <PageHero image={IMAGES.contact} eyebrow="Support" title="Contact us" description="Questions, disputes or feedback? A real person from our team will get back to you." />
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 lg:grid-cols-[1fr_300px]">
      <section aria-label="Contact form">
        <ContactForm />
      </section>
      <aside className="space-y-4 rounded-xl border border-border bg-surface p-5 text-sm lg:self-start" aria-label="Contact details">
        <p className="flex items-start gap-2">
          <Mail className="mt-0.5 size-4 text-primary" aria-hidden /> <Edit>support email</Edit>
        </p>
        <p className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 text-primary" aria-hidden /> <Edit>Registered address</Edit>
        </p>
        <p className="flex items-start gap-2">
          <Clock className="mt-0.5 size-4 text-primary" aria-hidden /> Mon–Sat, 10 AM – 8 PM IST
        </p>
        <p className="text-muted">
          Grievance Officer: <Edit>name, email</Edit>
        </p>
      </aside>
    </div>
    </>
  );
}
