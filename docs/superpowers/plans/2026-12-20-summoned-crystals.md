# Summoned Crystals Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the summoned-project card on `/skills` with a swipeable row of flat-faced hexagon crystals, restyled flairs, a dimmed circle backdrop and a ✕ reset.

**Architecture:** Pure logic (colour/contrast, row layout, active-project selection, flair categories, accent rules) lives in small TypeScript modules with Vitest unit tests. React components in `app/skills/crystals/` render the crystal row from that logic; interaction rules (tap targets, swipe, keys, flip reset) are covered by React Testing Library tests in jsdom. Visual results are checked with screenshots at phone size.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind v4, Vitest + @testing-library/react + jsdom (added in Task 1).

**Spec:** `docs/superpowers/specs/2026-12-20-summoned-crystals-design.md` (approved mockups in `docs/superpowers/specs/2026-12-20-summoned-crystals/`).

## Global Constraints

- **Branch:** all work happens on `feat-summoned-crystals`. It already exists. Run `git branch --show-current` before the first change and switch to it if needed. Never commit this work to `dev` or `main`.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code (`AGENTS.md`).
- Palette tokens (from `app/globals.css`): parchment `#f4ecd8`, plum `#1b1626`, ink `#3f3222`. Light crystal text is parchment; dark crystal text is plum (`#1b1626`).
- Fonts: titles `font-pixel-mono` (Press Start 2P); descriptions and flairs `font-pixel-sans` (VT323).
- Icons: `hn hn-location-pin-solid` (map pin), `hn hn-refresh-solid` (flip), from the already-loaded pixel icon font.
- Map link: `projectMapHref(project.id)` from `app/projects/world-map/config.ts`.
- All text on a crystal face is at least **4.5:1** contrast.
- Respect `prefers-reduced-motion: reduce` for the summon, flip, row slide and flair orbit.
- Back face: about 70% toward black (`mix(accent, #000, 0.72)`), edge lines at 35% opacity. Front edge highlight: `mix(accent, #fff, 0.55)`.
- Backdrop filter once anything is summoned: `saturate(0.35) brightness(0.55)`.
- Slots and the skill books stay live while crystals show; the ✕ is the full reset.

## Review Focus

1. **Vertical page scroll on a phone that starts on a crystal.** The page must still scroll, and a slightly diagonal scroll must not count as a swipe. Pinned by the swipe tests in Task 5 (vertical-dominant drag → no step) and `touch-action: pan-y` on crystals.
2. **A tap that wobbles a few pixels.** It is a tap (flip/activate), not a swipe. Pinned in Task 5 (drag under 40px → click still fires).
3. **Arrow keys pressed while focus is elsewhere on the page.** They must not move the row (the book and other pages use arrows). Pinned in Task 5 (keydown on `document.body` → no change).
4. **Changing skills while a crystal is flipped or the active one stops matching.** The row updates in place, the flip resets, and the active project becomes the first match. Pinned in Task 2 (`pickActiveIndex`) and Task 5 (re-render with a new list).
5. **Corner slots under the crystal row.** On a phone the active crystal's band overlaps the corner slots vertically; only the crystals themselves may catch pointer events so the slots stay tappable. Pinned in Task 6 (row container `pointer-events-none`, crystals `pointer-events-auto`), verified in Task 8's screenshot pass by tapping a corner slot.

---

### Task 1: Test setup and colour helpers

**Files:**
- Modify: `package.json` (devDependencies, `"test"` script)
- Create: `vitest.config.ts`
- Create: `lib/color.ts`
- Test: `lib/color.test.ts`

**Interfaces:**
- Produces (in `lib/color.ts`):
  - `PARCHMENT = "#f4ecd8"`, `PLUM = "#1b1626"`
  - `mixHex(a: string, b: string, t: number): string` (linear RGB mix in sRGB space, lowercase `#rrggbb`)
  - `contrastRatio(a: string, b: string): number` (WCAG 2.x)
  - `textOn(bg: string): typeof PARCHMENT | typeof PLUM` (whichever contrasts more; ties go to parchment)
  - `type CrystalPalette = { face: string; faceText: string; backFace: string; backText: string; edge: string; bevels: [string, string, string, string, string, string] }`
  - `crystalPalette(accent: string): CrystalPalette`: `face` = accent, `backFace` = `mixHex(accent, "#000000", 0.72)`, `edge` = `mixHex(accent, "#ffffff", 0.55)`, texts via `textOn`, `bevels` = face shaded by `[0.35, 0.15, -0.25, -0.45, -0.3, 0.05]` (positive mixes toward white, negative toward black), ordered top-right, right, bottom-right, bottom-left, left, top-left. Same values as the approved mockup.

- [ ] **Step 1: Confirm the branch**

Run: `git branch --show-current`
Expected: `feat-summoned-crystals` (if not: `git switch feat-summoned-crystals`)

- [ ] **Step 2: Install test tooling**

Run: `npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event`
Add `"test": "vitest run"` to `scripts`. Create `vitest.config.ts` with `environment: "jsdom"`, `esbuild: { jsx: "automatic" }`, and `resolve.alias` mapping `@` to the repo root (matches `tsconfig.json` `@/*`).

- [ ] **Step 3: Write the failing tests** in `lib/color.test.ts`

```ts
expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1);
expect(contrastRatio(PARCHMENT, PLUM)).toBeCloseTo(15.0, 1);
expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
expect(textOn("#18b0b0")).toBe(PLUM);      // bright teal → dark text
expect(textOn("#116979")).toBe(PARCHMENT); // deep teal → light text
const p = crystalPalette("#DE7119");
expect(p.face.toLowerCase()).toBe("#de7119");
expect(contrastRatio(p.face, p.faceText)).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio(p.backFace, p.backText)).toBeGreaterThanOrEqual(4.5);
expect(p.bevels).toHaveLength(6);
```

- [ ] **Step 4: Run to verify they fail**

Run: `npm test -- lib/color.test.ts`
Expected: FAIL (module `./color` not found)

- [ ] **Step 5: Implement `lib/color.ts`** with the signatures above.

- [ ] **Step 6: Run to verify they pass**

Run: `npm test -- lib/color.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json vitest.config.ts lib/color.ts lib/color.test.ts
git commit -m "Add Vitest and crystal colour helpers"
```

---

### Task 2: Project data: accents, flair categories, active selection

**Files:**
- Modify: `lib/projects.ts` (`Project.accent` required; accents for all 19 projects; new flair helpers)
- Modify: `app/skills/useSkillCircle.ts` (keep the active project by id; clamped stepping)
- Test: `lib/projects.test.ts`, `app/skills/useSkillCircle.test.ts`

**Interfaces:**
- Consumes: `contrastRatio`, `crystalPalette` from Task 1.
- Produces (in `lib/projects.ts`):
  - `Project.accent: string` (required)
  - `type FlairEntry = { id: SkillId; layer: StackLayer }`
  - `getProjectFlairEntries(project: Project): FlairEntry[]`: same skills and order as `getProjectFlair`, each with the first non-core layer it appears in for that project.
  - `FLAIR_LAYER_COLORS: Record<Exclude<StackLayer, CoreLayer>, string>` = `{ styling: COLORS.wilds, cms: COLORS.road, orm: COLORS.river, auth: COLORS.start, devops: COLORS.workshop, integration: COLORS.market, practice: COLORS.citadel }` using `COLORS` from `lib/mapTheme.ts`.
- Produces (in `app/skills/useSkillCircle.ts`):
  - `pickActiveIndex(summoned: Project[], activeId: string | null): number` (index of `activeId`, else `0`)
  - The hook returns `summoned: Project[]`, `activeIndex: number`, `select(index: number): void`, `step(delta: 1 | -1): void` (clamped to `[0, summoned.length - 1]`, no wrap). Remove `cycle`, `activePosition` and `summonedCount`. Keep `active`. `place` and `clearSlot` stop resetting the active index; `reset()` clears the active id.

- [ ] **Step 1: Write the failing tests**

`lib/projects.test.ts`:
```ts
test("every project has an accent", () => projects.forEach(p => expect(p.accent).toMatch(/^#[0-9a-fA-F]{6}$/)));
test("accents are distinct", () => expect(new Set(projects.map(p => p.accent.toLowerCase())).size).toBe(projects.length));
test("accents are real colours, not near-grey", () => projects.forEach(p => expect(hslSaturation(p.accent)).toBeGreaterThanOrEqual(0.35)));
test("crystal text passes 4.5:1 on both faces", () => projects.forEach(p => {
  const c = crystalPalette(p.accent);
  expect(contrastRatio(c.face, c.faceText)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(c.backFace, c.backText)).toBeGreaterThanOrEqual(4.5);
}));
test("PartyUp flair carries its layers", () => {
  const e = getProjectFlairEntries(projects.find(p => p.id === "partyup")!);
  expect(e).toContainEqual({ id: "jwt", layer: "auth" });
  expect(e).toContainEqual({ id: "anthropic", layer: "integration" });
  expect(e.map(x => x.id)).toEqual(getProjectFlair(projects.find(p => p.id === "partyup")!));
});
```
(`hslSaturation` is a small local helper in the test file.)

`app/skills/useSkillCircle.test.ts`:
```ts
expect(pickActiveIndex([a, b, c], "b")).toBe(1);
expect(pickActiveIndex([a, c], "b")).toBe(0);   // active no longer matches → first
expect(pickActiveIndex([], "b")).toBe(0);
// renderHook: after step(1) past the end, activeIndex stays at summoned.length - 1
```

- [ ] **Step 2: Run to verify they fail**

Run: `npm test -- lib/projects.test.ts app/skills/useSkillCircle.test.ts`
Expected: FAIL (missing accents, `getProjectFlairEntries` and `pickActiveIndex` not defined)

- [ ] **Step 3: Implement**

Make `accent` required and give all 19 projects a distinct accent that passes the tests. Replace Puppy Love's `#DEE3E2` and break the repeats of `#18B0B0` and `#DE7119`. Add `getProjectFlairEntries` and `FLAIR_LAYER_COLORS`. In the hook, store `activeId: string | null` instead of `activeIndex` and derive the index with `pickActiveIndex`.

- [ ] **Step 4: Run to verify they pass, then type-check**

Run: `npm test && npx tsc --noEmit -p .`
Expected: all PASS. The type-check reports errors only in `SummoningCircle.tsx`/`page.tsx` uses of the removed `cycle`/`activePosition`/`summonedCount` (fixed in Task 6). Note them; do not patch around them.

- [ ] **Step 5: Commit**

```bash
git add lib/projects.ts lib/projects.test.ts app/skills/useSkillCircle.ts app/skills/useSkillCircle.test.ts
git commit -m "Give every project a distinct accent and keep the active project across skill changes"
```

---

### Task 3: Row layout and flair orbit math

**Files:**
- Create: `app/skills/crystals/layout.ts`
- Test: `app/skills/crystals/layout.test.ts`

**Interfaces:**
- Produces:
  - `NEIGHBOUR_SCALES = [1, 0.45, 0.28] as const` (distance 0, 1, 2; from the approved mockup 120/54/34px)
  - `MAX_PER_SIDE = 2`
  - `type RowSlot = { index: number; distance: number; scale: number; x: number; visible: boolean }`
  - `getRowSlots(count: number, active: number, gap = 0.04): RowSlot[]`: one slot per project. `distance = |index - active|`; `visible = distance <= MAX_PER_SIDE`; `scale = NEIGHBOUR_SCALES[distance]` or `0` when hidden. `x` is the slot centre relative to the active centre, in units of the active crystal's width: neighbours pack edge to edge with `gap` between them, negative to the left.
  - `flairOffsets(count: number): number[]`: evenly spaced `offset-distance` percentages starting at 0 (`[0, 25, 50, 75]` for 4).

- [ ] **Step 1: Write the failing tests**

```ts
const s = getRowSlots(3, 1);
expect(s.map(x => x.distance)).toEqual([1, 0, 1]);
expect(s[1]).toMatchObject({ scale: 1, x: 0, visible: true });
expect(s[0].x).toBeCloseTo(-(0.5 + 0.04 + 0.45 / 2), 5);
expect(s[2].x).toBeCloseTo(0.5 + 0.04 + 0.45 / 2, 5);
const five = getRowSlots(5, 0);
expect(five.map(x => x.visible)).toEqual([true, true, true, false, false]);
expect(five[3].scale).toBe(0);
expect(getRowSlots(1, 0)).toEqual([{ index: 0, distance: 0, scale: 1, x: 0, visible: true }]);
expect(flairOffsets(4)).toEqual([0, 25, 50, 75]);
expect(flairOffsets(0)).toEqual([]);
```

- [ ] **Step 2: Run to verify they fail**

Run: `npm test -- app/skills/crystals/layout.test.ts`
Expected: FAIL (module not found)

- [ ] **Step 3: Implement `layout.ts`**

- [ ] **Step 4: Run to verify they pass**

Run: `npm test -- app/skills/crystals/layout.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/skills/crystals/layout.ts app/skills/crystals/layout.test.ts
git commit -m "Add crystal row layout and flair orbit math"
```

---

### Task 4: The crystal (shape, faces, tap targets)

**Files:**
- Create: `app/skills/crystals/CrystalGem.tsx` (SVG only)
- Create: `app/skills/crystals/Crystal.tsx`
- Modify: `app/globals.css` (flip transition and its reduced-motion override)
- Test: `app/skills/crystals/Crystal.test.tsx`

**Interfaces:**
- Consumes: `crystalPalette`, `CrystalPalette` (Task 1); `Project` (Task 2); `projectMapHref`.
- Produces:
  - `CrystalGem({ palette, side }: { palette: CrystalPalette; side: "front" | "back" }): JSX.Element`: pointy-top regular hexagon in a `0 0 100 115.47` viewBox. Outer radius 57.7, inner (flat face) radius 40. Six bevel polygons, face polygon, then edge strokes (outer outline, inner outline, six spokes) in `palette.edge`, `stroke-opacity` 1 on the front and 0.35 on the back. A glow via `drop-shadow` in the accent. Decorative: `aria-hidden`.
  - `Crystal(props: { project: Project; active: boolean; flipped: boolean; position: number; count: number; onFlip: () => void; onActivate: () => void }): JSX.Element`

Tap targets (spec table, exact). Use separate controls, never a link inside a button:

| State | Control | Accessible name | Action |
|-------|---------|-----------------|--------|
| not active | one button over the whole crystal | `Show {title}` | `onActivate` |
| active, front | one button over the face and the bottom flip icon | `{title}: show description` | `onFlip` |
| active, back | link at top-centre: `hn-location-pin-solid` | `View {title} on the map` | navigates to `projectMapHref(id)` |
| active, back | one button over the description and the bottom flip icon | `Show {title} name` | `onFlip` |

- The wrapper has `role="group"` and `aria-label="{title}, {position + 1} of {count}"`.
- Front and back are both in the DOM (3D flip with `backface-visibility: hidden`). The hidden face gets `inert` and `aria-hidden`.
- Front: the title in `font-pixel-mono`, coloured `palette.faceText`, inside the inner face. Back: the description in `font-pixel-sans`, coloured `palette.backText`, spanning about 82% of the crystal's width. Descriptions longer than 90 characters use a smaller size, with a 6-line clamp as a safety net.
- Crystals get `touch-action: pan-y` (Review Focus 1).

- [ ] **Step 1: Write the failing tests** (`Crystal.test.tsx`, React Testing Library)

```ts
// active, front: one button flips; no map link rendered as reachable
render(<Crystal project={partyup} active flipped={false} position={1} count={3} onFlip={flip} onActivate={act} />);
await user.click(screen.getByRole("button", { name: "PartyUp: show description" }));
expect(flip).toHaveBeenCalledTimes(1);
expect(screen.queryByRole("link", { name: "View PartyUp on the map" })).toBeNull();
expect(screen.getByRole("group", { name: "PartyUp, 2 of 3" })).toBeTruthy();

// active, back: pin links to the map, description button flips back, they are different elements
rerender(<Crystal ... flipped />);
expect(screen.getByRole("link", { name: "View PartyUp on the map" }).getAttribute("href")).toBe("/projects?project=partyup");
await user.click(screen.getByRole("button", { name: "Show PartyUp name" }));
expect(flip).toHaveBeenCalledTimes(2);
expect(screen.getByRole("link", { name: /on the map/ }).closest("button")).toBeNull();

// not active: activates, never flips
rerender(<Crystal ... active={false} flipped={false} />);
await user.click(screen.getByRole("button", { name: "Show PartyUp" }));
expect(act).toHaveBeenCalledTimes(1);
expect(flip).toHaveBeenCalledTimes(2);
```

- [ ] **Step 2: Run to verify they fail**

Run: `npm test -- app/skills/crystals/Crystal.test.tsx`
Expected: FAIL (module not found)

- [ ] **Step 3: Implement `CrystalGem.tsx`, `Crystal.tsx`, and the flip CSS** in `globals.css`. With reduced motion the flip swaps instantly.

- [ ] **Step 4: Run to verify they pass, and lint**

Run: `npm test -- app/skills/crystals/Crystal.test.tsx && npx eslint app/skills/crystals`
Expected: PASS; no lint errors

- [ ] **Step 5: Commit**

```bash
git add app/skills/crystals/CrystalGem.tsx app/skills/crystals/Crystal.tsx app/skills/crystals/Crystal.test.tsx app/globals.css
git commit -m "Add the hexagon crystal with separate flip and map targets"
```

---

### Task 5: The crystal row (layout, swipe, keys, pips, flip reset)

**Files:**
- Create: `app/skills/crystals/CrystalRow.tsx`
- Create: `app/skills/crystals/useSwipe.ts`
- Modify: `app/globals.css` (`crystal-summon` keyframes; row slide transition; reduced-motion overrides)
- Test: `app/skills/crystals/CrystalRow.test.tsx`

**Interfaces:**
- Consumes: `Crystal` (Task 4); `getRowSlots` (Task 3).
- Produces:
  - `CrystalRow(props: { projects: Project[]; activeIndex: number; onSelect: (index: number) => void; onStep: (delta: 1 | -1) => void }): JSX.Element`
  - `useSwipe(onSwipe: (delta: 1 | -1) => void): { onPointerDown; onPointerMove; onPointerUp; onPointerCancel }` (React pointer handlers). A swipe needs horizontal travel ≥ **40px** and `|dx| > |dy|`. Swiping left (dx < 0) calls `onSwipe(1)` (next). After a swipe, the click that follows is suppressed. Anything shorter is a tap and passes through.

Behaviour:
- Each crystal is absolutely positioned at `translateX(x × activeWidth) scale(scale)` from `getRowSlots`. Hidden slots are not rendered. Moves animate unless reduced motion is on.
- Active crystal width: `min(40cqw, 220px)`, height × 1.1547. The row's parent sets `container-type: inline-size`.
- Flip state lives here as `flippedId: string | null`. It resets to `null` whenever the active project's id changes (including when the `projects` prop changes).
- Keys: `ArrowLeft` and `ArrowRight` call `onStep(-1)` and `onStep(1)`, but only from a keydown on the row element (Review Focus 3). Enter and Space are handled natively by the buttons.
- Pips: one parchment square per project, the active one fully opaque, the rest at 35% opacity. They are decorative (`aria-hidden`), because position is announced by each crystal's group label. With one project, no pips are rendered.
- The row container is `pointer-events-none`. Crystals and pips opt back in with `pointer-events-auto` (Review Focus 5).
- On mount the row plays `crystal-summon`: scale from 0 at the centre to full size over 450ms ease-out. It does not replay on prop changes, because the row only mounts when crystals first appear. With reduced motion, no animation.

- [ ] **Step 1: Write the failing tests**

```ts
// 3 projects, middle active: three crystals rendered, three pips
render(<CrystalRow projects={[a, b, c]} activeIndex={1} onSelect={sel} onStep={step} />);
expect(screen.getAllByRole("group")).toHaveLength(3);
expect(screen.getAllByTestId("pip")).toHaveLength(3);
// one project: no pips
rerender(<CrystalRow projects={[a]} activeIndex={0} ... />);
expect(screen.queryAllByTestId("pip")).toHaveLength(0);
// tapping a side crystal selects it
await user.click(screen.getByRole("button", { name: `Show ${c.title}` }));
expect(sel).toHaveBeenCalledWith(2);
// keys only from inside the row
fireEvent.keyDown(document.body, { key: "ArrowRight" }); expect(step).not.toHaveBeenCalled();
fireEvent.keyDown(screen.getByTestId("crystal-row"), { key: "ArrowRight" }); expect(step).toHaveBeenCalledWith(1);
// swipe: horizontal 80px left → next; 20px wobble → still a tap; vertical-dominant → nothing
swipe(activeCrystal, { dx: -80, dy: 5 }); expect(step).toHaveBeenLastCalledWith(1);
swipe(activeCrystal, { dx: 20, dy: 2 }); // then click → flip button fires
swipe(activeCrystal, { dx: 50, dy: 90 }); // step count unchanged
// flip resets when the active project changes
await user.click(screen.getByRole("button", { name: `${b.title}: show description` }));
rerender(<CrystalRow projects={[a, b, c]} activeIndex={2} ... />);
rerender(<CrystalRow projects={[a, b, c]} activeIndex={1} ... />);
expect(screen.getByRole("button", { name: `${b.title}: show description` })).toBeTruthy();
```
(`swipe` is a test helper dispatching `pointerdown`/`pointermove`/`pointerup` with `clientX`/`clientY`.)

- [ ] **Step 2: Run to verify they fail**

Run: `npm test -- app/skills/crystals/CrystalRow.test.tsx`
Expected: FAIL (module not found)

- [ ] **Step 3: Implement `useSwipe.ts`, `CrystalRow.tsx`, and the CSS**

- [ ] **Step 4: Run to verify they pass, and lint**

Run: `npm test && npx eslint app/skills/crystals`
Expected: PASS; no lint errors

- [ ] **Step 5: Commit**

```bash
git add app/skills/crystals/CrystalRow.tsx app/skills/crystals/useSwipe.ts app/skills/crystals/CrystalRow.test.tsx app/globals.css
git commit -m "Add the swipeable crystal row with pips and flip reset"
```

---

### Task 6: Wire into the skills page (backdrop, ✕ reset, flairs)

**Files:**
- Modify: `app/skills/SummoningCircle.tsx` (backdrop dimming; ✕ reset; drop the card)
- Modify: `app/skills/FlairOrbit.tsx` (shard tags on an oval)
- Modify: `app/skills/page.tsx` (render `CrystalRow`; pass the new hook API; remove the "Clear circle" button)
- Modify: `app/globals.css` (`.crystal-backdrop`, `.flair-tag`, oval orbit keyframes)
- Delete: `app/skills/SummonedCard.tsx`
- Test: `app/skills/FlairOrbit.test.tsx`

**Interfaces:**
- Consumes: hook API from Task 2 (`summoned`, `activeIndex`, `select`, `step`, `reset`, `hasAnySlot`, `active`); `CrystalRow` (Task 5); `getProjectFlairEntries`, `FLAIR_LAYER_COLORS` (Task 2); `flairOffsets` (Task 3).
- Produces:
  - `SummoningCircle` props: `slots`, `openLayers`, `focusedLayer`, `summoned: boolean`, `hasAnySlot: boolean`, `onPlace`, `onClearSlot`, `onFocusLayer`, `onReset: () => void`. It no longer renders the card or the flairs.
  - `FlairOrbit({ project }: { project: Project })` renders one `.flair-tag` per `getProjectFlairEntries` entry.

Behaviour:
- **Backdrop:** while `summoned` is true, the circle's squares, ring and slots get `.crystal-backdrop` (`filter: saturate(0.35) brightness(0.55)`, 300ms transition). Slots stay clickable.
- **✕ reset:** a button with `aria-label="Clear the circle"`, shown when `hasAnySlot`. It sits just outside the circle's top-right corner, clear of the top-right (language) slot. Minimum 44×44px tap area. Parchment `✕` on plum, matching the pixel bubbles. Calls `onReset`.
- **Page layout:** `CrystalRow` (when `summoned.length > 0`) and `FlairOrbit` (for `active`, keyed by `active.id`) render in an overlay over the circle section, absolutely centred on the circle. The section gets `container-type: inline-size`.
- **Flair tag:** a mini pixel bubble (plum, parchment text, 2px stepped border), with VT323 text led by a diamond shard (`clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%)`) filled with `FLAIR_LAYER_COLORS[layer]`.
- **Flair orbit:** each tag follows `offset-path: ellipse(min(46cqw, 200px) calc(min(46cqw, 200px) * 0.62) at 50% 50%)` with `offset-rotate: 0deg`. It animates `offset-distance` from its `flairOffsets` start through +100% over 28s (`ORBIT_SECONDS`), linear and infinite. With reduced motion there's no animation and tags hold their start positions. Flairs keep today's `pull-in` fly-in, and their container is `pointer-events-none`.

- [ ] **Step 1: Write the failing test** (`FlairOrbit.test.tsx`)

```ts
render(<FlairOrbit project={partyup} />);
const tags = screen.getAllByTestId("flair-tag");
expect(tags.map(t => t.textContent)).toEqual(getProjectFlairEntries(partyup).map(e => SKILLS[e.id].label));
expect(screen.getByText("JWT").closest("[data-testid=flair-tag]")!.getAttribute("style")).toContain(FLAIR_LAYER_COLORS.auth);
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- app/skills/FlairOrbit.test.tsx`
Expected: FAIL (no `flair-tag` elements)

- [ ] **Step 3: Implement** the changes above. Delete `SummonedCard.tsx`, and remove `CircleSlot` imports or props that are no longer used.

- [ ] **Step 4: Verify**

Run: `npm test && npx tsc --noEmit -p . && npx eslint app/skills components lib`
Expected: all tests PASS. tsc is clean. Lint shows no new errors (the one pre-existing `TitleScreen.tsx` error is allowed).

- [ ] **Step 5: Commit**

```bash
git add -A app/skills app/globals.css
git commit -m "Show summoned projects as crystals over a dimmed circle with a reset button"
```

---

### Task 7: Production build

**Files:** none (verification only)

- [ ] **Step 1: Build**

Run: `npm run build`
Expected: compiles; route table lists `/skills` as static (○)

- [ ] **Step 2: Commit** only if the build forced a fix; otherwise nothing to commit.

---

### Task 8: Phone and desktop visual check

**Files:** none in the repo (screenshots go to the session scratchpad)

Drive headless Chrome (CDP, as done earlier this session) against the dev server. Viewports: 390×844 at DPR 2, and 1440×900. Set `sessionStorage["title-screen:skills"] = "1"` first.

- [ ] **Step 1: Summon PartyUp** (TypeScript, React, .NET, PostgreSQL). Screenshot. Expected: the crystal is centred; the circle is dimmed; flairs are on the oval with shards; the ✕ is visible top-right, clear of the slot.
- [ ] **Step 2: Summon a 3+ match** (place only TypeScript and React, or whatever gives three or more). Screenshot. Expected: neighbours are smaller on both sides; pips are present; nothing overlaps the ✕.
- [ ] **Step 3: Flip the active crystal.** Screenshot. Expected: the darker back; the description fits (check PartyUp, the longest at 130 characters); the pin is at the top and the flip icon at the bottom.
- [ ] **Step 4: Tap a corner slot while crystals show.** Expected: that skill clears (Review Focus 5).
- [ ] **Step 5: Tap the ✕.** Expected: crystals and flairs disappear; the circle returns to full colour.
- [ ] **Step 6: Repeat Steps 1–3 at 1440×900.** Expected: the same layout, with bigger crystals up to the 220px cap.
- [ ] **Step 7: Report** the screenshot paths and anything that failed. If a fix is needed, make it, re-run the affected step, and commit with a message naming the fix.
