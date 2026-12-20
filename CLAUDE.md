# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Next.js version warning

This is Next.js 16.5 / React 19.3. APIs and conventions differ from older Next.js. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code. `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and `experimental.agentFeedback`. Tailwind v4 runs through a Turbopack loader rule (`@tailwindcss/turbopack`), not PostCSS. `next dev` rewrites `AGENTS.md`, so commit it along with your work.

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run build`: production build (also type-checks)
- `npm run lint`: ESLint (flat config, `eslint-config-next` core-web-vitals + typescript)

- `npm test`: Vitest (`vitest run`)
- `npx vitest run <file>`: run a single test file

## Architecture

The site is a game-themed personal portfolio. Each route is a self-contained mini-experience, and route-specific code lives next to its `page.tsx` under `app/<route>/`. Shared UI is in `components/`, and shared data is in `lib/`. The import alias `@/*` maps to the repo root.

**Shell (`app/layout.tsx`, `app/template.tsx`)**: The body is a fixed `h-dvh` flex column with `overflow-hidden`. Pages fill `<main>` and handle their own scrolling. The layout wraps everything in `CollectiblesProvider`, `SiteHeader`, `Navbar` and `ScreenShake`. `template.tsx` replays a "channel change" / TV-static transition on every navigation.

**Navigation as game cartridges**: `components/Navbar.tsx` defines the nav links (`NavLink` in `navTypes.tsx`). Each link renders as a cartridge (`NavCart`), and the current route's cart sits "inserted" in `NavConsole`. On the landing page (`app/page.tsx`), `DraggableCart` lets the user drag a cart into the console. `components/cartHandoff.ts` is a module-level handoff so the console doesn't replay its insert animation after a drag. Navbar renders desktop and mobile consoles at the same time.

**Routes**
- `/about`: side-scrolling "adventure" (`World`, `HorizontalRoom`, `Character`). `roomScroll.ts` is a tiny pub/sub for scroll events.
- `/projects`: MapLibre fantasy world map in `app/projects/world-map/`. MapLibre and PMTiles are loaded lazily, browser-only (`maplibre.ts`). The style is built in code (`style/`), with colors and zone names shared with `MapLegend` through `lib/mapTheme.ts`. Markers come from `public/map/projects.geojson`. Base tiles are `public/map/world.pmtiles`, rebuilt outside this repo with tippecanoe (see `public/map/map_update.md`). `projectDetails.ts` joins a map marker's `slug` to a full record in `lib/projects.ts` by `id`.
- `/skills`: "summoning circle". The user fills slots with skills, and the matching projects are "summoned". `useSkillCircle.ts` holds the state, and the matching rules live in `lib/projects.ts`.
- `/more`: three.js dungeon room (`scene.ts`, `DungeonRoom.tsx`). Hobbies are defined in `hobbies.tsx`, and some unlock only after the matching collectible is found (`useUnlockedHobbies.ts`).

**`lib/projects.ts`** holds the skill registry (`SKILL_DEFS`, `StackLayer`) and the project records. Projects refer to skills by typed `SkillId`, not by label strings. The world map, project view and summoning circle all read from it.

**Collectibles**: `lib/collectiblesData.ts` is the single registry. `CollectibleId` is derived from its keys, so an unknown id is a compile error. `CollectiblesContext` saves progress to localStorage (`portfolio-collectibles-v1`), drops ids it doesn't recognize, and shows a toast when one is collected. Place `<Collectible id="..." />` anywhere on the site.

**TitleScreen** (`components/TitleScreen.tsx`) wraps a page with an intro/controls screen. Whether it has been dismissed is saved to sessionStorage, or to localStorage when the user picks "forever".

## Styling

Tailwind v4 with the theme set in `app/globals.css` (`@theme`). It defines pixel fonts `--font-pixel-sans` (VT323) and `--font-pixel-mono` (Press Start 2P), and headings use the pixel mono font. Pixel art images use `[image-rendering:pixelated]`. Icons come from `@hackernoon/pixel-icon-library` (an icon font, imported in the layout).
