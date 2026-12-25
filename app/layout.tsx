import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/layout/Providers";
import { SITE_KEYWORDS, SITE_NAME, SITE_URL } from "@/lib/api/seo";
import { siteJsonLd } from "@/lib/server/seoMeta";
import { JsonLd } from "@/components/seo/JsonLd";
import GoogleAnalytics from "@/components/googleanalyatics";
import "./globals.css";

// Self-hosted (latin subset, variable weight) so builds and dev never depend on reaching Google Fonts.
const inter = localFont({ src: "./fonts/inter-latin-var.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });
const interTight = localFont({ src: "./fonts/inter-tight-latin-var.woff2", variable: "--font-inter-tight", weight: "500 700", display: "swap" });

const description = "GamesX Tournament (gamesxtournament.com): daily esports tournaments for BGMI, Free Fire MAX, Valorant, COD Mobile and more. Small entry fees, real prize money, instant room details.";
const defaultTitle = `${SITE_NAME} | Daily BGMI, Free Fire & Valorant Esports Tournaments`;
const ogImage = { url: "/gamesxtournament.webp", width: 2508, height: 2508, alt: `${SITE_NAME} logo` };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: defaultTitle, template: `%s | ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "games",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/gamesxtournament.webp" },
  formatDetection: { telephone: false },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", url: `${SITE_URL}/`, title: defaultTitle, description, images: [ogImage] },
  twitter: { card: "summary_large_image", title: defaultTitle, description, images: [ogImage.url] },
};

export const viewport: Viewport = { themeColor: "#09090b", colorScheme: "dark", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${interTight.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-bg text-fg">
        <GoogleAnalytics />
        <JsonLd data={siteJsonLd()} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
