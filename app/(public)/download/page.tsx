import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { DownloadApp } from "@/components/download/DownloadApp";
import { IMAGES } from "@/lib/images";
import { staticMetadata } from "@/lib/seo/staticPage";

export const metadata: Metadata = staticMetadata({
  title: "Download the App",
  description: "Download the official GamesX Tournaments Android app. Join BGMI, Free Fire MAX and other esports tournaments, track your wallet and get room details on your phone.",
  path: "/download",
});

export default function DownloadPage() {
  return (
    <>
      <PageHero image={IMAGES.contact} eyebrow="Mobile app" title="Download the app" description="Join tournaments, get room details and track your winnings right from your phone." />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <DownloadApp />
      </div>
    </>
  );
}
