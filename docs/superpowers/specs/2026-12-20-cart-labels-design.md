# Cart labels redesign

## Intent

The nav cartridges' physical shape and gray plastic are good; the labels are not. Today each label is a full-bleed photo with a small gradient box on top, and each cart overrides that box differently (scooped corners, wood texture, bevel, no box), so the four carts don't read as one set and the art is too busy. The goal is one shared label system, modeled on N64 cartridges, where **the title is the point** and the art sits quietly behind it.

## Goals

- One label system shared by every cart: art-first, no box behind the title.
- Each cart has its own display font, the way different N64 games have their own logo type. No pixel fonts on the labels.
- Flat, simple SVG background scenes replace the photos.
- Titles never spill outside the label window, on desktop (192×96) or mobile (96×48).

## Non-goals

- The cart's shape, gray body, arched window, and all cart animations (lift, insert, return, float, drag) stay as they are.
- The console, the shelf slots and Navbar layout are unchanged.
- The scenes are not detailed illustrations and don't animate.

## Approaches considered

1. **Static SVG files in `public/carts/`, referenced by `bgImage` (chosen).** The existing image frame in `NavCart` keeps working unchanged. It's the smallest diff. The colors are baked into each file, which is fine because the scenes are deliberately simple and the text matters more.
2. **Inline SVG React components that take the accent color.** These could animate later, but they add four components and change `NavLink` to carry a component. Not worth it for backgrounds that aren't meant to have much to them.

## Design

**Label structure** (from mockup option A, "Art-first"):
- The art fills the arched window, with a dark fade from the top (`black/50` → transparent by 50%) so the title stays readable.
- The title sits top-center, where it is today, set in the cart's font and accent color, with a 1px black outline (text-shadow ring) and a 2px hard black drop shadow. It does not wrap.
- Below the title, a small accent-colored ribbon holds the subtitle in **Oswald 600**, uppercase and letter-spaced, with dark text, a light top highlight and a darker 1px bottom edge. Every cart uses this same ribbon, which is what keeps them reading as a set. It is hidden on mobile, as the subtitle is today.
- The console "shaded" gradient for an inserted or seated cart stays.

**Fonts per cart** (loaded with `next/font/google` in `app/layout.tsx` as CSS variables):

| Cart | Font | Accent |
|---|---|---|
| About / Adventure | Cinzel Decorative 900 | `#ff9d00` |
| Works / Projects | Bungee | `#9af12f` |
| Skills / Summon | Pirata One | `#65d3ff` |
| More / Expansion Pack | Metal Mania | `#ff5c3c` |

Each cart gets its own title font size, tuned so it fits the window at both breakpoints. The mockup sizes were 20 / 20 / 29 / 26px on desktop, but they spilled over and must be checked in the browser.

**Scenes** (`public/carts/*.svg`, viewBox `0 0 160 84`, `preserveAspectRatio="xMidYMid slice"`). Use the SVG from the approved mockup, with the accent-derived colors written out as fixed hex values:
- About: purple-to-orange sunset sky, pale sun, two hill layers and pine silhouettes.
- Works: dark teal sea with wave lines, two green islands, a dashed parchment route and a red X.
- Skills: navy sky, a cyan rune circle with a pentagram and a few stars.
- More: dark red brick wall, an arched doorway glowing in the accent color, and two torches.

**Cleanup:** remove the `.cart-label-About/Works/Skills/More` rules from `app/globals.css` and the inline gradient and border styles from `NavCart`. Replace the four old images in `public/` only if nothing else uses them.

## Left to the builder

- How the per-cart font and size are stored (a field on `NavLink` or a small lookup in `NavCart`).
- The final pixel sizes and ribbon spacing, checked in the running app on both breakpoints and in the console-inserted state.
