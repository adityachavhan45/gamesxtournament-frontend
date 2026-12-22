# SEO changelog

## 2026-12-22: Static pages SEO / AEO / GEO pass
- All static pages use `staticMetadata()` (lib/seo/staticPage.ts): absolute self-canonical, full Open Graph + Twitter with share image, googleBot max-snippet/max-image-preview.
- Root layout no longer sets a canonical (it leaked "/" onto pages without their own).
- New titles/descriptions: home, tournaments, games, blog, news, about, contact, fair-play, privacy, terms, refund-policy, register. Login/dashboard/profile: noindex (dashboard/profile also nofollow), login removed from sitemap.
- Schema: WebPage / AboutPage / ContactPage / CollectionPage + BreadcrumbList on every static page; FAQPage + HowTo on home (text = visible FAQ/steps); ItemList on listings; dateModified on policies.
- H1s: /tournaments "Esports Tournaments", /games "Tournament Games", /news "Esports News".
- Server-rendered intro text under listings (components/seo/ListingIntro.tsx) for non-JS crawlers.
- robots.txt names search + AI crawlers (allowed on public pages); /llms.txt added.
- Check on 2027-01-05 and 2027-01-21 in Search Console (impressions/CTR per page). Revert rule: if a page's clicks drop >30% over 28 days vs the 28 days before, restore its previous title/description.
