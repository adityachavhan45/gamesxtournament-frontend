# GamesX Tournaments

Multi-game esports tournaments (BGMI, Free Fire MAX, Valorant, COD Mobile, Clash Royale, eFootball…; admins add games at /admin/games) — Next.js 16 (App Router, cacheComponents) + TypeScript + Tailwind v4.

## Setup

```bash
npm install lucide-react react-hook-form zod @hookform/resolvers date-fns
npm run dev
```

## Demo accounts (mock auth, any 6+ char password)

| Role        | Email               |
| ----------- | ------------------- |
| Player      | player@gamesx.test  |
| Admin       | admin@gamesx.test   |
| Super admin | super@gamesx.test   |

In development a floating role switcher (bug icon, bottom-left) lets you jump between roles.

## Architecture

- `lib/api/*` — service layer (in-memory mock data, 300 ms delay). Pages/components only import from here.
- `lib/mock/*` — seed data (times relative to first load).
- `lib/auth.ts` — fake auth context (session in localStorage).
- `hooks/useLiveTournament.ts` — simulated realtime (polling); swap the transport for Socket.io, keep the return shape.
- `components/tournament/PaymentStep.tsx` — mock payment; replace with Razorpay checkout using the same props.
- Set `NEXT_PUBLIC_SITE_URL` for canonical URLs, sitemap and share links.
- Legal pages contain `[EDIT: …]` placeholders for company name, address, GST, email and grievance officer.
"# gamesxtournament-frontend" 
