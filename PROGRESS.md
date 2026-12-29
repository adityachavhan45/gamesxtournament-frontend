# Progress

Defaults/notes:
- Kept existing Next 16.5.1 (prompt said 15); cacheComponents + partialPrefetching kept on.
- Tailwind v4: theme tokens defined via @theme in app/globals.css.

Steps:
- Packages lucide-react, react-hook-form, zod, @hookform/resolvers, date-fns NOT installed (user installs manually); tsc "Cannot find module" errors for them are expected until then.
- Mock times are built lazily relative to Date.now() (client-only) to satisfy cacheComponents prerender rules.
- Markdown rendered by a small in-house renderer (no extra libs allowed).
- Step 1 — done — pending: steps 2–12
- Step 2 — done — pending: steps 3–12
- Step 3 — done (client-side guards via RequireAuth; usePathname wrapped in Suspense; ran 'next typegen' to refresh route types) — pending: steps 4–12
- Step 4 — done (post covers are themed gradients via CoverArt, no external images) — pending: steps 5–12
- Step 5 — done (room details gated in lib/api by registration + 15-min window) — pending: steps 6–12
- Step 6 — done (demo login: any mock email + any 6+ char password) — pending: steps 7–12
- Step 7 — done (leaderboard is public at /leaderboard/[id]) — pending: steps 8–12
- Step 9 — done (share URLs use NEXT_PUBLIC_SITE_URL, default https://gamesx.example) — pending: steps 10–12
- Step 10 — done (contact submit via lib/api/support.ts; [EDIT] markers in legal pages) — pending: steps 11–12
- Step 11 — done (admin guards client-side; /admin/admins wrapped in super_admin RequireAuth + hidden from sidebar) — pending: step 12
- Step 12 — done (polish: stable useNow snapshot, README, date-fns timeAgo in admin) — pending: none. User to run: npm install lucide-react react-hook-form zod @hookform/resolvers date-fns
- Multi-game refactor — done: Game is now data (lib/mock/games.ts, gamesApi, admin /admin/games CRUD + active toggle); Tournament uses `game` (Game.id) + `teamSize` (replaces solo/duo/squad mode); User.gameIds is Record<gameId, id>; game ID validation is loose (3–40 chars) since formats differ (Riot ID, player tag…); perKillPoints 0 = placement-only scoring. Seeded: BGMI, FF MAX, COD Mobile, Valorant, Clash Royale, eFootball.
- Responsive pass — done: header hamburger menu (< lg) with all pages; bottom nav/top nav switch at lg (tablets get bottom nav); safe-area insets (viewportFit cover); admin sidebar → drawer below lg; Table `labels` prop = stacked card rows on phones (all admin tables); modals become bottom sheets on phones; inputs 16px on phones (no iOS zoom); legal TOC collapsed on mobile; tournament join/room card shown first on mobile; grids tuned for sm/md/lg; body overflow-x clip.
- Professional design pass — done: neutral near-black palette (zinc), single orange brand colour (dark text on orange for AA contrast), focus rings use primary; Rajdhani dropped → Inter Tight display font; no glows/gradients; badges and headings sentence-case (no shouty uppercase/bold); new SVG logo mark matching app/icon.svg; footer with trust row + Play/Company/Legal columns; home adds StatsStrip (tournamentsApi.publicStats, baseline in lib/mock/stats.ts) and TrustSection; tournament header flat with game-tone top bar. Copyright year is a static constant (2026) to avoid Date.now in prerender.
- Images pass — done: stock photos (Unsplash License, hot-linked via next/image remotePatterns; all slots in lib/images.ts, swap to /public/images/* for own photos). Photo (components/ui/Photo.tsx) + PageHero (components/layout/PageHero.tsx) used on home hero, tournaments, blog, news, about, contact, legal pages; photos also in game tiles, tournament cards/detail (by game platform), how-it-works steps, trust section, blog/news cards + post pages, login/register side panel (lg+), dashboard banner. Not visually checked in browser (dev server not started per CLAUDE.md).
- Brand rename — done: every standalone "GamesX" → "GamesX Tournaments" (titles, metadata, legal, mock posts, footer, logo wordmark). Demo emails (@gamesx.test) and URL slugs left unchanged.
- Demo data removed — done: deleted lib/mock/{tournaments,activity,posts,stats}.ts; db starts with no tournaments/registrations/results/transactions/posts. Kept the games catalog (lib/mock/games.ts, editable at /admin/games) and one bootstrap super_admin (admin@gamesx.test, any 6+ char password) so the admin panel is reachable. Public stats are now real counts (no baseline). seo.ts returns a "_" placeholder for generateStaticParams (cacheComponents needs ≥1) and nothing for sitemap. Note: data is still in-memory, so admin-added content resets on reload until a real backend is wired.
- Separate admin/player logins — done: admin pages moved to app/admin/(panel)/ (guarded layout); new /admin/login (unguarded) for admin + super_admin only; /login is players only (each portal rejects the other's accounts). Real password check (no more "any 6+ chars"). Bootstrap accounts superadmin@gamesx.test (super_admin) + admin@gamesx.test (admin), passwords in lib/mock/users.ts (mockPasswords) — change before launch. /admin/admins now creates separate admin accounts (name/email/phone/password/role) and Remove deletes the account instead of demoting to player. Player area (dashboard/profile) restricted to role player; header shows only "Admin panel" for admins; admin sidebar has Logout → /admin/login. Removed dev RoleSwitcher (it bypassed login).
- Backend admin login — done: new ../backend (Express 5 + MySQL, mysql2, bcryptjs, JWT in httpOnly cookie `gx_admin`, path /api/admin). `npm run seed` creates DB + `admin_users` table + super admin/admin from backend/.env (empty password → random, printed once). Routes: POST /api/admin/auth/login, GET /me, POST /logout, POST /logout-all. Role is never in the token; read from DB per request. Frontend proxies /api/* → BACKEND_URL (default http://localhost:5000) via next.config rewrites. /admin/login uses backend; panel verifies session with /me (components/admin/AdminSession.tsx). Dashboard moved to /admin/dashboard (/admin redirects). Role hiding: only a super admin sees "Super admin" anywhere; Users page lists players only (admins never listed, can't be banned from there); admin stats count players only. Mock admin accounts removed. Pending: Admins page (/admin/admins) and all other admin data still use the in-memory mock — wire to backend next. Edited .next/types by hand for the moved route (next typegen can't run in the Linux VM); `next dev` regenerates it.
- Google login (players) — done: firebase SDK installed; lib/firebase.ts (lazy-loaded, popup sign-in, config from NEXT_PUBLIC_FIREBASE_* in .env — empty until user adds keys; button shows a "not set up" error until then). "Continue with Google" on /login only (not /admin/login); lib/api/auth.ts loginWithGoogle signs in an existing player by email or creates one (phone/IGN/game IDs filled later on profile); admin accounts are rejected. Google "G" logo keeps Google's brand hex colours (branding rule exception). Pending: player auth still in-memory mock — when moved to backend, verify the Firebase idToken with firebase-admin.
- DB rule (user): admin logins and player logins must live in SEPARATE tables. Admins = `admin_users` (done). Players must get their own table (e.g. `players`) — never store players in admin_users or admins in the players table.
- Player accounts on backend — done: new MySQL table `players` (separate from admin_users; created automatically on server start / npm run seed). Routes /api/auth: register, login, google (Firebase ID token verified with firebase-admin using FIREBASE_PROJECT_ID only, no service account), me (GET/PATCH profile), change-password, logout, logout-all. Cookie `gx_player` (aud gx-player, 30 days) — separate from `gx_admin`. Same email in admin_users and players are two unrelated accounts. Google login with an email that already has a password account links Google to it. Google-only players can "Set a password" on profile. Frontend: lib/api/playerAuth.ts; PlayerGuard verifies the session with /api/auth/me. Still mock: tournament registrations/transactions (stored by player id in memory).
- Players = Google only — done: /login and /register show only "Continue/Sign up with Google" (components/auth/GoogleAuth.tsx); email/password removed for players (RegisterForm, ForgotPasswordForm and /forgot-password deleted; profile password card removed; backend /api/auth/register, /login, /change-password removed). First Google login creates the row in `players`; new players (no phone/IGN) are sent to /profile. LoginForm is now admin-only (/admin/login, email + password, admin_users). Firebase web config is in .env (NEXT_PUBLIC_FIREBASE_*), read by lib/firebaseConfig.ts — no keys in code; .env.example lists the names; backend needs FIREBASE_PROJECT_ID in backend/.env. Ran `next typegen` after deleting the route.
- Wallet + Razorpay + withdrawals — done (backend + frontend):
  - New tables: wallet_transactions (ledger, unique `reference` stops double credit), payment_orders, tournament_registrations, withdrawal_requests; players.wallet_balance. Amounts are whole rupees. Every balance change goes through services/wallet.js applyTx (row lock, never below 0).
  - Add money: POST /api/wallet/deposit/order → Razorpay Checkout (lib/razorpay.ts) → /deposit/verify (HMAC check) credits wallet. Webhook /api/payments/razorpay/webhook (payment.captured/order.paid) credits too, once. Keys in backend/.env: RAZORPAY_KEY_ID/SECRET/WEBHOOK_SECRET (empty → "Add money" disabled). Limits WALLET_MIN_DEPOSIT=10, MAX=10000, MIN_WITHDRAWAL=50.
  - Razorpay opens only after our <dialog> is closed (modal dialogs sit in the top layer and would cover it): hooks/useAddMoney + JoinModal hides itself during top-up.
  - Join: POST /api/tournaments/:id/join takes the entry fee from the wallet (402 if short; join modal offers "Add ₹X"). Registrations moved from browser mock to MySQL; room details now come from /my-registration and /api/me/registrations for registered players 15 min before start.
  - Withdrawals: player requests (UPI or bank) — available = balance − pending requests; money leaves the wallet only when admin marks it paid (/admin/withdrawals). Reject leaves wallet unchanged. Player can cancel a pending request.
  - Admin: Users page shows wallet + "Funds" modal (add prize / add / deduct with reason, history); tournament page "Pay prizes to wallets" (matches result team name → registration, once per team); cancelling a tournament refunds entry fees to wallets; dashboard stats from backend incl. pending withdrawals.
- Dashboard wallet — done: WalletCard (balance, Add money, Withdraw, withdrawal requests) also on /dashboard above the tabs (history stays in its Transactions tab, refreshed after wallet changes); profile keeps the full card with history.
- Blog + News on backend — done:
  - New MySQL table `posts` (type blog|news, slug unique per type, sanitized HTML content, Cloudinary cover image, SEO fields, is_published + published_at; a future published_at = scheduled). Created on server start. created_at/updated_at are written as UTC_TIMESTAMP() (column default would use the MySQL server zone).
  - Backend routes: admin /api/admin/posts/blog and /api/admin/posts/news (list, get, create, update, PATCH published, delete; content images uploaded to Cloudinary, removed when no longer used). Public /api/posts/:type (paged, ?category), /categories, /latest, /:slug, /:slug/related. Sitemap includes posts.
  - Admin: separate pages /admin/blog and /admin/news (+ /new, /[id]) with React Quill content, cover image, category suggestions, author, publish date/time in IST, Published switch, SEO card (slug, meta title/description, focus keyword, noindex). Old /admin/posts and the Markdown editor/renderer removed.
  - Site: /blog and /news read from the backend; post page renders the Quill HTML (.rich-text), metadata from the post SEO fields, BlogPosting/NewsArticle JSON-LD.

## Header logo + SEO sitemaps (2026-12-22)
- Header shows only the logo image (`<Logo markOnly />`); footer/admin still show the name.
- Domain: https://gamesxtournament.com (NEXT_PUBLIC_SITE_URL in .env, default in lib/api/seo.ts). Alt names + keywords in SITE_ALT_NAMES / SITE_KEYWORDS.
- Sitemaps (route handlers, lib/server/sitemapXml.ts): /sitemap.xml (index), /page-, /game-, /tournament-, /blog-, /news-sitemap.xml. Image tags on games/tournaments/posts; Google News tags on news from the last 48h. app/sitemap.ts removed.
- Backend listForSitemap now also returns title/name, image, category, publishedAt, startTime, status.

## Custom dropdown (2026-12-22)
- `Select` in components/ui/Field.tsx no longer uses the browser's native popup: page-drawn listbox in the top layer (popover), sized to the field, kept inside the viewport (flips above when needed), works over modals. Hidden native <select> keeps the value, so `register`, `value`/`onChange` callers are unchanged. Keyboard: arrows, Home/End, Enter/Space, Esc, type-ahead.

## Mobile menu drawer (2026-12-22)
- Hamburger moved to the right of the header (after Login/account). Opens a right-side drawer (portal to body) that slides in right→left and out left→right (keyframes drawer-in/out in globals.css). Closes on X, backdrop, Esc, link click, route change, or growing to lg. Scroll locked while open; 350ms fallback unmount.
- Map/mode (TournamentForm) and Category (PostEditor) now use `Input suggestions` (custom list) instead of <datalist>.

## No em dashes (2026-12-22)
- Removed every em dash from site code (app, components, lib, hooks) and backend (messages, wallet descriptions, comments). Empty values now show "-"; titles use "|"; wallet descriptions use "Label: detail". Old wallet_transactions rows 9, 11, 13, 14 updated the same way.

## Static pages SEO (2026-12-22)
- See seo/changelog.md. Helpers: lib/seo/staticPage.ts (staticMetadata, staticPageJsonLd, faqJsonLd, howToJsonLd), components/seo/ListingIntro.tsx, lib/server/llmsTxt.ts (/llms.txt).
- TODO (needs owner): real company name/address/support email (components/legal/company.tsx) and social profile URLs, then add contactPoint + sameAs to the Organization schema.

## Full check (2026-12-22)
- lint, tsc, build, backend node --check: pass. All public pages 200, one title/canonical/H1 each, valid JSON-LD; sitemaps valid XML, all URLs 200 + indexable.
- Game/tournament/leaderboard pages now render server-fetched data first (`initial` prop), so the first HTML has the H1 and content.
- TournamentDetail skips /my-registration when logged out (was a 401 on every visit).

## Remove player from tournament (2026-12-22)
- Admin > Tournaments > Manage > Registrations: Remove button (upcoming/live only) with optional reason; the entry fee is always refunded, and removed teams are hidden from the admin lists. Backend: POST /api/admin/tournaments/:id/registrations/:regId/remove.
- Registration row is kept (status refunded/removed + removed_at, remove_reason, removed_by), slot is freed, and the player can join again while registrations are open (the new entry replaces the removed one). Player sees the notice on their dashboard and the tournament page.

## Results entry + leaderboard names (2026-12-22)
- Results entry (admin) shows each player's account name, team name, and every member's in-game name + game ID.
- Public leaderboard shows only the registering player's account name (`Result.playerName`, falls back to teamName). No IGN or game ID in the public results API.

## Slugs in admin URLs (2026-12-22)
- /admin/tournaments|games|blog|news/<slug> (helpers in lib/paths.ts: adminTournamentPath, adminGamePath, adminPostPath). Old id URLs still open and switch to the slug (hooks/useSlugUrl.ts). Admin GET routes accept slug or id.
- "new" and all-number slugs can't be used (they clash with /new and ids).

## Wallet history wording (2026-12-23)
- Players see "Money added / Money deducted: <reason>" instead of "Added / Deducted by admin" (backend services/wallet.js, applied on read, so old entries change too). Admin > Users > Funds keeps the original wording.

## Mobile app section in admin (2026-12-27)
- /admin/dashboard/mobile-app: overview, tournaments (list/new/manage/edit), players (app wallet), payments, withdrawals. Its data is separate from the website's; player accounts, games and posts stay shared.
- Inside it the sidebar shows only the app's links plus "Website admin" to go back (AdminShell).
- Same components as the website's admin pages. components/admin/AdminChannel.tsx decides whose data they use (adminApi.channelApi(channel)); the mobile-app layout sets "app".
- App payments: payment QRs and optional direct UPI (default off); an admin approves each UTR. Only a super admin can change them. No Razorpay in the app (removed on request); the website still uses it.
- Payment QRs: a super admin adds QR images with a fixed amount. Many per amount, one active per amount (activating one switches off the others). The app shows the active amounts, the player pays and sends the UTR, an admin approves. Amount and image can't be edited; delete and add again.
- App tournaments have no public web page, so the form hides the SEO fields and Manage hides the public links.
- Deploy order: database backup, backend, website, app.

## Faster data loading (2026-12-29)
- Frontend only: no backend, database, query or SEO (metadata, JSON-LD, sitemaps) changes.
- Public pages get their first data from the Next.js server with the page (`components/layout/ApiSeed.tsx`, `lib/server/apiSeed.ts`, "use cache" + cacheLife "minutes"); the browser then refreshes it from /api as before. Responses over 200k chars are not sent (the browser loads those itself).
  - Every page (SiteShell): games list. Home: upcoming, live, stats, game counts, latest news. /tournaments: unfiltered list. /games: counts. /blog, /news: first page, categories, featured. Article pages: post + related. Game pages: the game's upcoming/live tournaments. Leaderboard: results (`components/layout/PageSeeds.tsx`).
- `hooks/useApi.ts`: optional `cacheKey` (keys in `lib/api/cacheKeys.ts` = API paths). Shared in-tab cache (instant on revisit), server-sent first data, identical concurrent requests sent once. Without `cacheKey` it behaves as before (admin pages untouched).
- `lib/api/http.ts`: identical GETs running at the same time share one request.
- `useLiveTournament`: tournament + results fetched in parallel; next poll starts only after the previous one ends; pauses while the tab is hidden and refreshes when shown.
- Wallet/dashboard cache keys include the player id (never shown to another account).
- Checked: tsc, lint, build pass; title/meta/canonical/JSON-LD identical to live on /, /blog, /news, game, tournament and leaderboard pages.

## Faster backend reads + dashboard (2026-12-29)
- No schema or data changes; only how often/in what order the same reads run.
- `refreshStatuses()` (backend/src/db/tournaments.js): same UPDATE, at most once per 5 s, concurrent callers share one run. Joining still checks the start time itself.
- `/api/me/registrations`: 3 queries in all (registrations, `findRows` IN, `resultsFor` IN) instead of 2 per tournament; each item now also has `result` (my row of that tournament's results or null). Website uses it (falls back to per-tournament requests on an older backend); the mobile app ignores the new field.
- `publicStats`, wallet `summary` and the app wallet state run their independent reads with Promise.all. Pool connectionLimit 10 → 20.
- `useLiveTournament`: every 5 s when live or starting within 30 min, 15 s for later upcoming ones, 30 s once completed/cancelled.
- Checked: backend logic against a fake pool (results, counts, wallet numbers unchanged), node --check, tsc, lint, build; tournament page polls with no console errors.

## Tournaments grouped by game (2026-12-29)
- Home "Live now" and /tournaments (when "All games" is selected) show one row per game, with the game's name above it (`components/tournament/TournamentsByGame.tsx`). Rows follow the order the games were added (oldest first); order inside a row is unchanged. With a game filter, /tournaments shows the plain grid as before. Home "Upcoming" is unchanged (owner's choice).
- Backend `toGame` now also returns `createdAt` (games.created_at). Until that backend is deployed, rows fall back to the games list order (by name).

## Deploy crash + dimmed cards (2026-12-29)
- "(0 , t.f) is not a function" on opening a tournament: a tab still running the previous build's JS after a deploy (the live build has no such call). `hooks/useReloadOnce.ts` + `app/error.tsx` / `app/global-error.tsx`: a browser-side error reloads the page once (sessionStorage stamp, at most once per 30 s) and shows a loader meanwhile; a repeat shows the error screen as before.
- Lists were dimmed (opacity-60) on every visit while the background refresh ran. `useApi` now returns `switching` (showing a previous key's data while a new key loads for the first time); TournamentsExplorer and PostsIndex dim only then.
- Home "Upcoming" is now grouped too (owner asked): one carousel row per game in `components/home/UpcomingCarousel.tsx` (uses `groupByGame`); arrows show only when a row has more cards than fit.

## Legal pages cleanup (2026-12-29)
- Removed every `[EDIT: …]` placeholder (owner's choices): company name, registered address and GSTIN removed; "operated by GamesX Tournaments"; support/grievance email = gamesxtournaments@gmail.com; grievance officer name/address removed; restricted-states line removed; courts = "Courts in India"; Privacy "Retention" section removed; About drops the "operated by … city" sentence. LAST_UPDATED → 29 December 2026. Same changes in the mobile app's legal content.

## App download via Cloudflare R2 (2026-12-29)
- Backend: `src/lib/r2.js` (SigV4 presigned URLs, no SDK; checked against AWS's published example), `src/services/appReleases.js` (list kept in R2 as `releases.json`, APKs at `apk/gamesxtournament-<version>.apk`, max 20 kept, no DB tables), routes `/api/admin/app/release` (GET for admins; upload-url/publish/delete super admin only) and public `/api/app-release`. Env: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL.
- Admin: Mobile app → App download (`/admin/dashboard/mobile-app/download`): browser PUTs the APK straight to R2 with progress, then publishes. Each version uploads once (new file name per version, so Cloudflare's cache never serves an old APK).
- Public: `/download` page (latest version, size, notes, install steps; "coming soon" until the first upload or while the backend lacks the route). Sitemap/nav not changed.
- Links to /download: header "Get App" button (icon only on mobile), footer Play list and the mobile menu ("Download App").
- Home page: "Get the app" section (components/home/AppBanner.tsx) after "How it works", button to /download. Home metadata/JSON-LD unchanged.
