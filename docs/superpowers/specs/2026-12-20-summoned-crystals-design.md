# Summoned Crystals: design

Date: 2026-12-20
Branch: `feat-summoned-crystals` (created from `dev`; all work happens here)

## Intent

The skills page (`/skills`) has a summoning circle: the visitor places core skills (language, frontend, backend, database) into its four slots, and every project built with that combination is "summoned". Today a summoned project shows as a dark card with its name, a description and a large "View on map" button. It's crowded and fights the circle's lines, the slots, the orbiting flair chips and a hard-to-see "Clear circle" button, especially on mobile. Paging between several matching projects uses tiny ‹ › buttons that are hard to see and hit.

The point of a summoned project is narrow: show the visitor that the skill combination they picked maps to something real that was built, and give them an easy path to see it in full on the project map (the site's source of truth for projects, at `/projects?project=<slug>`). It is not the place to explain the project.

The new design turns each summoned project into a **magic crystal** in an NES-to-N64 retro style. The crystals sit in a row; the one being viewed is largest; it flips to show a short description and a map pin.

## Goals

- Summoned projects read as crystals that clearly belong to the retro-game look of the site.
- The active project is obvious; more matches are obvious without counters (smaller neighbours + pips).
- Mobile first: swipe between projects, no small buttons to hunt for.
- One clear path to the full project: a map pin on the back of the crystal.
- The circle steps back visually once something is summoned, so the crystals and their flairs are the focus.

## Non-goals

- Redesigning the skill books (Core Skills / Flair). That is the next, separate project ("magic book": ink-and-parchment pages with tabs). This design must not depend on it, but should let crystals grow when that work frees vertical space on mobile.
- Thumbnails or screenshots inside crystals. The images are unreadable at this size and 14 of 19 are missing. Images are not used here at all.
- Changing the map's project view. It colours itself by map zone first (`ProjectView.tsx`), so the new accents won't appear there. Leave it alone.
- Count badges ("×3"). They were only a way of describing the layout in conversation.

## Anti-goals (would count as failure even if it works)

- Anything that makes the circle area more crowded on a phone than it is today.
- Two tap targets close enough to hit the wrong one.
- Text on a crystal that falls below 4.5:1 contrast.
- A crystal design that looks like a copy of a specific game's art. The reference was "flat-faced hexagonal gem"; draw our own.

## Constraints

- Next.js 16 / React 19 / Tailwind v4, in this repo's existing structure (`app/skills/`, shared data in `lib/projects.ts`). Read `node_modules/next/dist/docs/` before Next-specific code, per `AGENTS.md`.
- Palette tokens already exist in `app/globals.css`: `--color-parchment` `#f4ecd8`, `--color-plum` `#1b1626`, `--color-ink` `#3f3222` (Tailwind classes `text-parchment`, `bg-plum`, etc.). Fonts: Press Start 2P (`font-pixel-mono`) for titles, VT323 (`font-pixel-sans`) for body text.
- Icons from `@hackernoon/pixel-icon-library` (already loaded site-wide): `hn-location-pin-solid` for the map pin, `hn-refresh-solid` for flip.
- Circle geometry is driven by `--circle` and the variables in `app/skills/Circle.ts`. The four skill slots render at the circle's **corners**, leaving the horizontal band through the centre free for the crystal row. Note: `SLOT_DIR` reads as top/right/bottom/left, but each slot also carries Tailwind's `rotate-45` (with `origin-top-left`), which rotates its offset 45°. The rendered result is language top-right, frontend bottom-right, backend bottom-left, database top-left. This is the current layout and stays as is; no slot moves.
- State for which project is active already lives in `useSkillCircle` (`activeIndex`, `cycle`, `summoned`). The map deep link helper is `projectMapHref(slug)` in `app/projects/world-map/config.ts`.
- Respect `prefers-reduced-motion` everywhere something moves.

## The design (decided with the owner)

### Crystal shape and colour

- A **regular pointy-top hexagon** (height = width × 1.1547) with a **flat centre face** (an inset hexagon) and **six bevelled facets** between the face and the outer edge. Shorter and wider than an elongated gem, to leave room for text.
- Every crystal is coloured by its project's **accent**:
  - **Front face:** the plain accent colour.
  - **Bevels:** shades of the face colour, lit from the top-left (lighter on the upper-left facets, darker on the lower-right).
  - **Edges and vertices** (outer outline, inner outline, the six lines joining them) are **highlighted** in a lighter accent (accent mixed toward white).
  - **Back face:** a much darker accent (about 70% toward black), with the edge lines at partial transparency (about 35%) so they recede.
  - A soft glow in the accent colour around the crystal.
- **Text colour is chosen in code**, per face: parchment or a dark ink, whichever has the higher WCAG contrast against that face colour. Applies to the front and the back independently.
- Reference mockup (approved): `docs/superpowers/specs/2026-12-20-summoned-crystals/hex-crystal-v2.html` (open it in a browser; it renders with the real geometry and contrast code. Fonts and icons may not load outside the brainstorm server).

### Front and back content

- **Front:** the project name (Press Start 2P) on the face; a small **flip icon** (`hn-refresh-solid`) at the **bottom-centre**.
- **Back:** the short `description` in VT323, allowed to run wide across the bevels (most of the crystal's width; about four lines on a phone); a **map pin** (`hn-location-pin-solid`) at the **top-centre**; the **flip icon** at the **bottom-centre**.
- The map pin links to `projectMapHref(project.id)`. It has an accessible label, e.g. "View PartyUp on the map".

### Tap targets (owner's spec, exact)

On the **active** crystal:

| Side | Tap here | Result |
|------|----------|--------|
| Front | centre / title | flip to back |
| Front | flip icon (bottom) | flip to back |
| Back | map pin (top) | go to the project on the map |
| Back | description / centre | flip to front |
| Back | flip icon (bottom) | flip to front |

On a **side** (non-active) crystal, a tap makes it the active crystal. It never flips.

The pin and the flip icon must be separate controls with clear space between them (top vs bottom of the crystal). Don't wrap a link inside a button or a label.

### The crystal row

- The summoned projects sit in a horizontal row through the centre of the circle. *(Builder's call, made during review: the row may extend past the circle's edge and uses the full width of the summoning section, as in the approved row mockup. It sits outside the circle's box, and its sizes derive from the section, not from `--circle`.)* The **active** crystal is the largest. Neighbours shrink with distance from the active one: with 2 projects, the second sits small to the right; with 3, one small on each side; with more, further ones are smaller again.
- Show at most about two neighbours per side on a phone; anything beyond is hidden (or effectively off-screen) but still reachable by swiping. The pips show the full count.
- **Pips** (small parchment squares) under the row show how many projects there are and which is active. No pips when only one project is summoned.
- Crystal sizes derive from the space available, not fixed pixels, so the row grows when the book rework frees space.
- **Navigation:**
  - Mobile: swipe left/right.
  - Desktop: click a side crystal, ← / → keys, or drag. No arrow buttons.
  - Moving to another crystal flips the previously active one back to its front.
- Reference mockup: `crystal-row-v2.html` (same folder) for the row, sizes and pips. Its count badges and "View on map" button are superseded by this document.

### Flairs

- Flairs are a project's non-core skills (from `getProjectFlair`). They belong to the active crystal and swap when it changes, flying in again.
- **Look:** a small pixel-bordered tag in plum with parchment VT323 text (a mini version of `.pixel-bubble`), led by a tiny **diamond shard** in the colour of the flair's **category**, so flairs read as shards of the crystal. Reference: option A with option B's shard in `flair-styles.html`.
- **Category** is the stack layer the skill sits in for that project (`project.stack`). Colours come from the map's zone palette in `lib/mapTheme.ts`; the mockup used auth `#e0b23c`, cloud & devops `#3f7f99`, external APIs `#c9822f`, ORM `#5f93b0`, practices `#7b5ea7`.
- **Motion:** a slow orbit on an **oval** (wider than tall) around the active crystal, so flairs clear the corner slots. With reduced motion, they hold still on the oval.
- Must stay legible with PartyUp's count (nine or more flairs).

### Backdrop and layering

- Once at least one project is summoned, the summoning circle (lines, ring, slots and their skill icons) becomes a **backdrop**: desaturated and darker (option B in `backdrop-layering.html`, roughly `saturate(.35) brightness(.55)`). It is dimmed, not disabled. **Slots and the skill books stay live** while crystals are showing (owner decision): tapping a filled slot still clears that one skill, tapping an empty slot still focuses its layer in the book, and placing more skills still narrows the matches. The corner slots sit outside the crystal row's horizontal band, so their tap targets must not overlap the crystals.
- When nothing is summoned, the circle looks and works as it does today.

### Reset

- A close-style **✕** at the **top-right of the summoning area**, just outside the circle's top-right slot (not on it). It replaces the current "Clear circle" text button. It shows only when something is placed in the circle, and it clears everything (`reset()` in `useSkillCircle`). After a reset the crystals and flairs disappear and the backdrop returns to full colour.

### Summon moment

- Super simple: the crystal row **scales up to full size from the centre of the circle**. Flairs fly in as they do today. With reduced motion, it just appears.
- The summon animation plays only when crystals first appear (going from no matches to some). When the visitor changes skills while crystals are showing and the set of matches changes, the row updates in place without replaying it. *(Builder's call: if the active project is still in the new set it stays active, otherwise the first project becomes active, which matches `activeIndex` resetting to 0 today.)*
- If a change leaves no matches, the crystals and flairs go away and the circle returns to full colour.

### Accessibility

- The row reads as a list of projects with position, e.g. "PartyUp, 2 of 5".
- Flipping exposes the description to screen readers; the pin has a text label.
- Keyboard: ← / → move between crystals; Enter / Space flips the active one; the pin is a normal focusable link.
- All text on crystals at or above 4.5:1 (enforced by the text-colour code).

### Data: accents

- Every project in `lib/projects.ts` gets an `accent`, and the type makes it **required** so new projects can't ship without one.
- Accents should be distinct (today `#18B0B0` is used four times and `#DE7119` three times).
- Puppy Love's near-white `#DEE3E2` gets a real colour.
- Only 10 of 19 projects have an accent today, and Tower is `#DE7119` (the purple Tower in the mockups was a placeholder). Every accent must give text of at least 4.5:1 on its front face; a mid-tone purple like `#7b5ea7` only just reaches it.

## Left to the builder

- Component breakdown and file names (e.g. replacing `SummonedCard` with a crystal component and a row/carousel component), and how swipe is implemented (native scroll-snap was suggested in conversation, not decided).
- SVG vs CSS for the crystal geometry (the approved mockup uses inline SVG).
- Exact sizes, the neighbour scale steps, durations and easing of the flip, summon and swipe animations.
- The exact accent colour picked for each project, within the rules above.
- Colours for any flair categories not in the mockup (`styling`, `cms`), from the same zone palette.
- Whether `.superpowers/` gets added to `.gitignore` (the owner was told it would be, unless they objected).
