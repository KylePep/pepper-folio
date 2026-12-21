# Cart Labels Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the nav cartridges' boxed labels and photo backgrounds with an art-first label: flat SVG scene, per-cart display font, shared Oswald subtitle ribbon.

**Architecture:** Scenes are static SVGs in `public/carts/`, wired through the existing `NavLink.bgImage`. Fonts load via `next/font/google` in `app/layout.tsx` as CSS variables; each `NavLink` gains a `titleClass` naming its font and responsive size. All cart rendering already goes through `components/NavCart.tsx`.

**Tech Stack:** Next.js 16.5, React 19.3, Tailwind v4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-20-cart-labels-design.md`

## Global Constraints

- Cart shape, gray body, arched window and all cart animations unchanged.
- Fonts: About = Cinzel Decorative 900, Works = Bungee, Skills = Pirata One, More = Metal Mania, ribbon = Oswald 600. No pixel fonts on labels.
- Title never wraps and never spills past the window at 192×96 (lg) or 96×48 (mobile).
- Subtitle ribbon hidden below `md`, as today.
- Keep `public/grass_block.png` and `public/wood_texture.jpg` (used by /about and /skills).

## Review Focus

- Console-inserted cart (`shaded`): the bottom gradient must still sit over the new art and the title.
- Floating cart on `/` while dragging: font must apply (DraggableCart wrapper sets `font-pixel-mono`; the title's own font class must win).
- Mobile carts (96×48): title alone must fit; check the longest, "Skills" in Pirata One and "About" in Cinzel.
- Font loading: no layout jump in the nav; `next/font` handles this, verify no fallback flash in the build.
- The `/playing` console placeholder entry in `NAV_LINKS` is never rendered as a cart; it needs a `titleClass` only to satisfy the type.

---

### Task 1: Scenes, fonts, and label markup

**Files:**
- Create: `public/carts/about.svg`, `public/carts/works.svg`, `public/carts/skills.svg`, `public/carts/more.svg`
- Create: `components/navLinks.test.ts`
- Modify: `components/navTypes.tsx`, `components/navLinks.ts`, `app/layout.tsx`, `components/NavCart.tsx`, `app/globals.css:189-215`

**Interfaces:**
- Produces: `NavLink.titleClass: string`; CSS variables `--font-cart-about`, `--font-cart-works`, `--font-cart-skills`, `--font-cart-more`, `--font-cart-ribbon`.

- [ ] **Step 1: Write the failing test** in `components/navLinks.test.ts`: for every entry of `NAV_LINKS` except `CONSOLE_SLOT`, `bgImage` matches `/^\/carts\/[a-z]+\.svg$/`, the file exists under `public/` (`fs.existsSync`), and `titleClass` contains `font-(family-name:--font-cart-`.
- [ ] **Step 2: Run** `npx vitest run components/navLinks.test.ts` from `C:\` cased cwd. Expected: FAIL.
- [ ] **Step 3: Write the four SVGs** from the approved mockup (`.superpowers/brainstorm/*/content/labels-v3.html`, `SCENE`), viewBox `0 0 160 84`, `preserveAspectRatio="xMidYMid slice"`, `color-mix` values resolved to hex.
- [ ] **Step 4: Load fonts** in `app/layout.tsx` (`Cinzel_Decorative` 900, `Bungee` 400, `Pirata_One` 400, `Metal_Mania` 400, `Oswald` 600, latin subset) and add their `.variable` to `<html>`.
- [ ] **Step 5: Add `titleClass` to `NavLink`** and set it on each entry, with `bgImage` pointing at `/carts/<name>.svg`.
- [ ] **Step 6: Rewrite the label in `NavCart`**: drop the boxed div and its inline styles and `cart-label-*` class; render the title (`titleClass`, accent color, `cart-title` outline) and the ribbon (`cart-ribbon`, `hidden md:inline-block`, `--acc` accent). Add the top fade over the image. Keep the `shaded` gradient.
- [ ] **Step 7: In `globals.css`**, delete the `.cart-label-*` rules; add `.cart-title` (1px black text-shadow ring + 2px drop, `white-space: nowrap`, `line-height: .95`) and `.cart-ribbon` (Oswald, uppercase, letter-spaced, accent bg, highlight and bottom edge from the mockup).
- [ ] **Step 8: Run** the test (PASS), `npm run lint`, `npm run build`. Expected: all clean.
- [ ] **Step 9: Check in the browser** at lg and mobile widths: shelf, console-inserted, and dragging on `/`. Tune each `titleClass` size until nothing spills.
- [ ] **Step 10: Commit** spec, plan, SVGs, code, test and `AGENTS.md` if changed.
