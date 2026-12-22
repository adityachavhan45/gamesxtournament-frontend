@AGENTS.md

# Project: GamesX Tournaments (multi-game esports tournaments: BGMI, FF MAX, Valorant, COD Mobile, etc. — games are admin-managed data)

## Stack
- Next.js (App Router; repo is on Next 16.5 with cacheComponents + partialPrefetching) + TypeScript (strict) + Tailwind CSS v4
- lucide-react, react-hook-form + zod + @hookform/resolvers, date-fns. No other UI libraries.

## Structure
- app/ routes with groups: (public), (auth), (player), admin/
- components/ui/ base components; components/<feature>/ feature components (layout, tournament, blog, admin)
- lib/types.ts all shared types
- lib/mock/ mock data
- lib/api/ service functions returning mock data with 300ms fake delay. Pages and components call ONLY lib/api, never lib/mock.
- lib/auth.ts fake auth context
- hooks/ custom hooks

## Design
- Dark gaming theme. Colors as Tailwind theme tokens (bg, surface, primary, accent, success, danger). No raw hex inside components.
- Mobile-first (target 360px). Bottom nav on mobile, top nav on desktop.
- Every list: loading skeleton + empty state. Every form: zod validation with inline errors.
- Accessible: labels, focus states, alt text, semantic HTML.
- Money as ₹ with Indian number format. Times shown in IST.

## Working rules
- No explanations, no summaries, no recaps between steps. One short status line per step only.
- Never read node_modules (except node_modules/next/dist/docs), .next, *.lock, public/.
- Use grep/glob before opening files; open only what the current step needs.
- Reuse existing components/types before creating new ones. No unrelated refactors.
- Don't start the dev server. After each step run only npm run lint and npx tsc --noEmit, fix errors, then move on.
- Don't ask questions unless truly blocked. Pick a sensible default and note it in PROGRESS.md.
- Track progress in PROGRESS.md; on restart continue from the next unfinished step.

## Next 16 notes
- cacheComponents is on: components using useSearchParams / params must sit inside <Suspense>. Dynamic routes use generateStaticParams (≥1 param).
- Pages stay mounted (Activity) on navigation: reset transient UI (modals, menus) in a useLayoutEffect cleanup; use useId for DOM ids.
