# SPEC 01 — MVP screens (visual only)

**Status:** Implemented  
**Depends on:** none
**Date:** 2026-12-01

**Objective:** Port the five template screens (library, game detail, player, auth, hall of fame) into the Next.js App Router as a visual, mock-data-only MVP, in English, with no real games.

## Scope

### In
- Shared shell: root layout with nav (desktop + mobile drawer), footer, background/noise layers.
- Five screens ported from `references/templates/` as real routes:
  | Template | Route |
  |---|---|
  | `biblioteca.jsx` | `/` (Library: search + category chips + game cards with tilt hover) |
  | `detalle.jsx` | `/games/[id]` (cover, tags, stats, play button, top-10 leaderboard) |
  | `reproductor.jsx` | `/games/[id]/play` (HUD, CRT frame, simulated score timer, pause, game-over modal with save score) |
  | `auth.jsx` | `/auth` (sign in / create account tabs, guest button, social buttons) |
  | `salon.jsx` | `/hall-of-fame` (game tabs, podium, ranking table, "your best" row when logged in) |
- All UI copy translated to English (e.g. Library, Hall of Fame, Sign In, PLAY NOW). `<html lang>` changes to `en`.
- Mock data (`GAMES`, `CATS`, seeded scores) as typed TypeScript modules.
- Mocked state like the template: fake login persisted in `localStorage` (`av_user`), saved scores written to `localStorage` (`av_scores`).
- Responsive behavior already defined in the template CSS (mobile drawer, etc.).

### Not in
- Any real game logic or canvas/game engine. The player keeps the template's simulated score timer and static arena decoration.
- Real authentication, backend, database, OAuth (Google/GitHub buttons are inert).
- Showing locally saved scores in the Hall of Fame or game detail leaderboards (saved scores are only written, not read back).
- Tests (no runner configured), i18n infrastructure, SEO beyond basic metadata.
- Restyling: visual design stays as the templates define it.

## Data model

Typed modules under `lib/` (no persistence beyond the two localStorage keys):

```ts
type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
type Accent = "cyan" | "magenta" | "green" | "yellow";

interface Game {
  id: string;            // slug, e.g. "bloque-buster"
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: string;         // CSS class, e.g. "cover-bricks"
  color: Accent;
  best: number;
  plays: string;         // pre-formatted, e.g. "12.4K"
}

interface ScoreRow { rank: number; name: string; score: number; date: string }

interface User { name: string }                       // localStorage "av_user"
interface SavedScore { game: string; score: number; name: string; at: number } // localStorage "av_scores" (array)
```

- `lib/games.ts`: `GAMES`, `CATS` (`"ALL"` + categories), `getGame(id)`.
- `lib/scores.ts`: `seededScores(seed, count)` (deterministic, ported from `data.jsx`; dates formatted consistently server/client).
- Game descriptions are translated to English.

## Implementation plan

Each step leaves `npm run build` and `npm run lint` passing.

1. **Data layer.** Create `lib/games.ts` and `lib/scores.ts` with the types above and translated copy. Verify: type-checks, no UI change.
2. **App shell.** Update `app/layout.tsx` (`lang="en"`, wrap children with nav + `<main className="av-main">` + footer). Create `components/nav.tsx` (client component: mobile drawer state, active link via `usePathname`, auth button) and a small `UserProvider` (client, reads/writes `av_user`) exposing `user`, `login`, `signOut`. Hydration-safe: render guest state until mounted.
3. **Library (`/`).** Replace `app/page.tsx`. `components/game-card.tsx` (client: tilt effect, link to `/games/[id]`), `components/library.tsx` (client: search `q` + category filter, empty state as in the template).
4. **Game detail (`/games/[id]`).** `app/games/[id]/page.tsx` server component using `getGame` + `seededScores`; `notFound()` for unknown id; `generateStaticParams` over `GAMES`. Play button links to `/games/[id]/play`.
5. **Player (`/games/[id]/play`).** `app/games/[id]/play/page.tsx` + client `components/game-player.tsx` with score timer, lives, level, pause, end, game-over modal, save score to `av_scores`, play again, back links (EXIT → detail, BACK TO VAULT → `/`).
6. **Auth (`/auth`).** `app/auth/page.tsx` + client form component: tab toggle, submit logs in (name uppercased, max 10 chars, default `PLAYER1`) and redirects to `/`; guest button clears user and redirects to `/`.
7. **Hall of Fame (`/hall-of-fame`).** `app/hall-of-fame/page.tsx` + client tabs component: podium, table, "your best" row when logged in, back button.
8. **Polish and verification.** Mobile layout check, `not-found` page styled with the theme, remove unused scaffold code, run `npm run lint` and `npm run build`, manual walkthrough of all routes.

## Acceptance criteria

- [x] `npm run build` and `npm run lint` finish with no errors.
- [x] Routes `/`, `/games/[id]` (all 8 ids), `/games/[id]/play`, `/auth`, `/hall-of-fame` render and match the template visuals at desktop and mobile widths.
- [x] `/games/unknown` returns the 404 page.
- [x] Library: typing in search and selecting a category chip filter the cards; no matches shows an empty state; clicking a card or its PLAY button opens `/games/[id]`.
- [x] Detail: shows title, category tags, long description, stats, and a 10-row leaderboard whose output is identical across reloads (deterministic).
- [x] Player: score increases while running, stops on PAUSE, FIN opens the game-over modal, saving writes an entry to `localStorage["av_scores"]` and shows the saved confirmation, PLAY AGAIN resets state.
- [x] Auth: submitting the form sets `localStorage["av_user"]`, redirects to `/`, and the nav shows the user name; signing out clears it; guest button leaves user null.
- [x] Hall of Fame: switching game tabs changes podium and table; the "your best" row appears only when logged in.
- [x] Nav highlights the active section (Library also active on detail/player); mobile drawer opens and closes.
- [x] No hydration warnings in the browser console on any route.
- [x] All user-visible text is in English; `<html lang="en">`.
- [x] No game logic exists beyond the template's simulated timer.

## Decisions taken and discarded

- **Real App Router routes** instead of the template's JSON-in-hash navigation: shareable URLs and working back button. Discarded: single page with hash state.
- **Mocked state as in the template** (localStorage login/scores) instead of a purely static UI: keeps the flows interactive. Discarded: dead forms; reading saved scores back into leaderboards (deferred to a later spec).
- **English everywhere** (UI copy, routes, code). Discarded: Spanish copy/routes from the templates.
- **CSS stays as ported.** The template styles, tokens and fonts were already moved into `app/globals.css` and `app/layout.tsx` (previous commit), so this spec reuses them and only adds Tailwind for layout glue where convenient. Discarded: rewriting styles in Tailwind utilities.
- **Name:** "Arcade Bot" in the request is treated as a typo for "Arcade Vault" (name used in templates, CLAUDE.md and `package.json`).
- Templates are ported, never imported, per CLAUDE.md. UI work follows the `/frontend-design` skill.

## Identified risks

- **Next 16.4 / Cache Components:** `cacheComponents` is enabled, so reading `localStorage`, `Math.random` or dates must stay in client components, and dynamic data must be handled per the Cache Components guide. Read `node_modules/next/dist/docs/` before writing routes.
- **Hydration mismatch:** the user from `localStorage`, random scores in the player, and date formatting can differ between server and client. Mitigation: guest state until mounted, timers only in effects, fixed date format.
- **CSS coverage:** class names in `globals.css` must match the ported markup exactly; a missing class causes silent visual drift. Verify visually against `references/templates/Arcade Vault.html`.
- **Translation of seeded names/dates:** `seededScores` dates use `dd/mm/2026`; keep the format deterministic and independent of the locale.
