# Magic Book Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the two skill books on `/skills` with one two-page "spellbook" at a time:
- a core book: a list on the left, and on the right a description, "Used in" and Place
- a flair book: a contents page, paged lists and a small flair card

There is a core/flair toggle on every screen size, a shorter book on phones, and a balanced desktop layout.

**Architecture:**
- Pure data and logic come first and get unit tests: skill descriptions, projects-per-skill and flair pagination.
- A shared `SpellBook` shell draws the cover, the two pages, optional tabs, the footer and the page turn.
- `CoreBook` and `FlairBook` fill the shell. `page.tsx` shows one of them with a toggle.
- The old `Book.tsx`, `CoreSkillsBook.tsx` and `FlairBook.tsx` are deleted.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind v4, Vitest + React Testing Library (jsdom).

**Spec:** `docs/superpowers/specs/2026-12-20-magic-book-design.md`. The mockups are in `docs/superpowers/specs/2026-12-20-magic-book/`, and v2 is the approved one.

## Global Constraints

- **Branch:** all work is on `feat-magic-book`, which is already created off `dev`. Never commit to `dev` or `main`.
- **Next.js:** read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code (`AGENTS.md`).
- **Palette tokens:** parchment `#f4ecd8`, plum `#1b1626`, ink `#3f3222`. Book pages are parchment with ink text, inside a plum cover.
- **Fonts:** headings use `font-pixel-mono` (Press Start 2P). Body and list text use `font-pixel-sans` (VT323).
- **Icons:**
  - Core skills use the image at `SKILLS[id].icon`.
  - Flair skills use the diamond shard (`.flair-shard` with `--shard: FLAIR_LAYER_COLORS[layer]`).
  - UI icons come from the `hn hn-*` pixel font.
- **No scrolling inside the book** at any size. Content is paged instead.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, page turns swap instantly.
- **Selection is not placement:** clicking a core row only selects it. Only the **Place in circle** button and drag-and-drop place a skill. Nothing turns the page automatically.
- **Flair can't be placed:** flair is never placed in the circle, so the flair card has no Place button.
- **Tests:** Vitest with globals OFF, so import from `"vitest"`. Run from an uppercase `C:\` path. From a lowercase `c:\` cwd, every suite fails with "reading 'config'". Use `afterEach(cleanup)` when a file renders more than once.

## Review Focus

1. **A tech used by many projects.** JavaScript has 13. "Used in" must not overflow a phone page: it shows at most `USED_IN_LIMIT = 4` names, then "+N more". Pinned in Task 5.
2. **Switching tabs while a tech is selected.** The right page shows the new tab's default selection, never a stale tech from the previous tab. Pinned in Task 5.
3. **Clearing a slot from the circle while its tech is shown.** The right page's button flips from "Remove from circle" back to "Place in circle". Pinned in Task 5, by re-rendering without `chosen`.
4. **A flair card open while the page turns or the book unmounts.** The card closes; no orphan dialog is left behind. Pinned in Task 6.
5. **Long labels on a 390px phone** ("Product Ownership / PM", "Google Cloud Storage", "ASP.NET Core / .NET"). They wrap inside the row and the page never scrolls. Pinned by Task 8's check that `scrollHeight <= clientHeight` on every page.

---

### Task 1: Skill descriptions and "used in"

**Files:**
- Modify: `lib/projects.ts` (the `Skill` type and every `SKILL_DEFS` entry; add `getProjectsUsingSkill`)
- Test: `lib/projects.test.ts`

**Interfaces:**
- Produces:
  - `Skill = { label: string; layer: StackLayer; icon?: string; description: string }`. `description` is required.
  - `getProjectsUsingSkill(id: SkillId): Project[]`: the projects whose `getProjectSkills(p)` contains `id` (any layer), in `projects` order.

- [ ] **Step 1: Write the failing tests**

```ts
test("every skill has a one-line description", () => {
  for (const s of Object.values(SKILLS)) {
    expect(s.description.trim().length).toBeGreaterThan(0);
    expect(s.description.length).toBeLessThanOrEqual(70);
  }
});
test("getProjectsUsingSkill finds a skill in any layer", () => {
  const react = getProjectsUsingSkill("react");
  expect(react.length).toBeGreaterThan(0);
  expect(react.every((p) => getProjectSkills(p).has("react"))).toBe(true);
  expect(getProjectsUsingSkill("javascript")).toHaveLength(projects.filter((p) => getProjectSkills(p).has("javascript")).length);
});
```

- [ ] **Step 2: Run** `npx vitest run lib/projects.test.ts`. Expected: FAIL, because `description` is undefined.
- [ ] **Step 3: Implement.** Draft a plain, first-person-neutral one-liner of at most 70 characters for all 54 skills. Example: React: "Component UI library; my default for app frontends." Record in the report that the owner will review the copy. Add `getProjectsUsingSkill`.
- [ ] **Step 4: Run** `npx vitest run lib/projects.test.ts` and `npx tsc --noEmit -p .`. Expected: PASS and clean.
- [ ] **Step 5: Commit:** `git commit -m "Add one-line skill descriptions and projects-per-skill"`

---

### Task 2: Placing no longer turns the book

**Files:**
- Modify: `app/skills/useSkillCircle.ts` (`place`)
- Test: `app/skills/useSkillCircle.test.ts`

**Interfaces:**
- Produces: `place(layer, id)` leaves `focusedLayer === layer`. `clearSlot` and `reset` are unchanged.

- [ ] **Step 1: Write the failing test**

```ts
test("placing a skill keeps the book on that layer", () => {
  const { result } = renderHook(() => useSkillCircle());
  act(() => result.current.focusLayer("language"));
  act(() => result.current.place("language", "typescript"));
  expect(result.current.focusedLayer).toBe("language");
});
```

- [ ] **Step 2: Run** `npx vitest run app/skills/useSkillCircle.test.ts`. Expected: FAIL, with focusedLayer being the next open layer.
- [ ] **Step 3: Implement.** In `place`, replace the "turn the book to the next layer" line with `setCurrentLayer(layer)`.
- [ ] **Step 4: Run** the same command. Expected: PASS, with the other hook tests still green.
- [ ] **Step 5: Commit:** `git commit -m "Keep the book on the placed layer"`

---

### Task 3: Flair pagination

**Files:**
- Create: `app/skills/book/flairPages.ts`
- Test: `app/skills/book/flairPages.test.ts`

**Interfaces:**
- Consumes: `getFlairPalette(): PaletteGroup[]` (`{ layer, label, skills }`).
- Produces:
  - `FLAIR_ROWS_PER_PAGE = 6`
  - `type FlairRow = { kind: "header"; layer: StackLayer; label: string } | { kind: "skill"; id: SkillId; layer: StackLayer }`
  - `paginateFlair(groups: PaletteGroup[], rowsPerPage = FLAIR_ROWS_PER_PAGE): { pages: FlairRow[][]; starts: Partial<Record<StackLayer, number>> }`
    - Page numbering: the contents page is page 0, so `pages[i]` is **page i + 1**.
    - `starts[layer]` is the page number (1-based) where that layer's header sits.
  - `spreadOfPage(page: number): number` returns `Math.floor(page / 2)`. Spread s shows pages 2s (left) and 2s+1 (right), and spread 0 is [contents, page 1].
- Packing rule:
  - Fill pages in order.
  - A header takes one row.
  - Start a new page rather than leave a header as the last row of a page.
  - A category may continue onto following pages without repeating its header.

- [ ] **Step 1: Write the failing tests**

```ts
const { pages, starts } = paginateFlair(getFlairPalette());
test("no page is over the row limit", () => pages.forEach((p) => expect(p.length).toBeLessThanOrEqual(6)));
test("a header is never the last row on a page", () => pages.forEach((p) => expect(p.at(-1)!.kind).toBe("skill")));
test("every flair skill appears exactly once", () => {
  const ids = pages.flat().filter((r) => r.kind === "skill").map((r) => r.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.length).toBe(getFlairPalette().flatMap((g) => g.skills).length);
});
test("starts point at each header's page", () => {
  for (const g of getFlairPalette()) expect(pages[starts[g.layer]! - 1].some((r) => r.kind === "header" && r.layer === g.layer)).toBe(true);
});
test("spreadOfPage pairs pages", () => expect([0, 1, 2, 3, 4].map(spreadOfPage)).toEqual([0, 0, 1, 1, 2]));
```

- [ ] **Step 2: Run** `npx vitest run app/skills/book/flairPages.test.ts`. Expected: FAIL, because the module is not found.
- [ ] **Step 3: Implement** `paginateFlair` and `spreadOfPage`.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit:** `git commit -m "Add flair book pagination"`

---

### Task 4: SpellBook shell

**Files:**
- Create: `app/skills/book/SpellBook.tsx`
- Modify: `app/globals.css`: add `.book-turn-fwd` / `.book-turn-back`, reusing the existing `page-fwd` / `page-back` keyframes, plus a reduced-motion override that sets `animation: none`.
- Test: `app/skills/book/SpellBook.test.tsx`

**Interfaces:**
- Produces: the component and its props.

```ts
type BookTab = { key: string; label: string; done?: boolean; muted?: boolean };
type SpellBookProps = {
  title: string;                 // tablist / region label
  tabs?: BookTab[];              // omit for no tabs (flair)
  activeTab?: number;
  onTabChange?: (i: number) => void;
  turnIndex: number;             // grows when moving forward; drives turn direction
  left: ReactNode;
  right: ReactNode;
  footer?: { label: string; canBack: boolean; canForward: boolean; onTurn: (d: 1 | -1) => void };
  children?: ReactNode;          // overlays drawn over the spread (the flair card)
};
export default function SpellBook(props: SpellBookProps): JSX.Element
```

- **Look:**
  - A plum cover holds a parchment spread: two pages with a shaded spine, as in the v2 mockup.
  - Tabs sit above the cover. A done tab shows "✓", a muted tab is dimmed, and the active tab joins the page.
- **Page turn:** the spread is keyed on `turnIndex`.
  - Moving forward (index goes up) applies `book-turn-fwd`, which reads as the right page lifting and landing on the left.
  - Moving back applies `book-turn-back`.
- **Sizing:**
  - The pages are `overflow-hidden`, with no scroll anywhere.
  - Height comes from the parent. Phone sizing is set in Task 7.
- **Tabs:** they are `role="tab"` buttons inside `role="tablist" aria-label={title}`, with `aria-selected` on the active one.

- [ ] **Step 1: Write the failing tests**

```ts
test("renders both pages and the tabs", () => { /* render with tabs [a,b], left "L", right "R"; expect tablist name title, 2 tabs, text L and R */ });
test("tab click reports its index", async () => { /* click tab b → onTabChange(1) */ });
test("footer turns and disables at the ends", async () => { /* canBack false → "Previous page" disabled; click "Next page" → onTurn(1) */ });
test("turn direction follows turnIndex", () => {
  const { rerender, container } = render(<SpellBook title="t" turnIndex={0} left="a" right="b" />);
  rerender(<SpellBook title="t" turnIndex={1} left="c" right="d" />);
  expect(container.querySelector(".book-turn-fwd")).toBeTruthy();
  rerender(<SpellBook title="t" turnIndex={0} left="a" right="b" />);
  expect(container.querySelector(".book-turn-back")).toBeTruthy();
});
```

- [ ] **Step 2: Run** `npx vitest run app/skills/book/SpellBook.test.tsx`. Expected: FAIL, because the module is not found.
- [ ] **Step 3: Implement** the component and the CSS. Reuse the existing "adjust state during render" direction pattern from `Book.tsx`'s `useTurnDirection`.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit:** `git commit -m "Add the two-page SpellBook shell"`

---

### Task 5: Core book

**Files:**
- Create: `app/skills/book/CoreBook.tsx`
- Test: `app/skills/book/CoreBook.test.tsx`

**Interfaces:**
- Consumes:
  - `SpellBook` (Task 4)
  - `getProjectsUsingSkill`, `SKILLS[id].description` (Task 1)
  - `getSkillPalette`, `getValidOptions`, `SKILL_DRAG_KEY`
  - `Collectible`
- Produces: `CoreBook({ slots, openLayers, focusedLayer, onPlace, onClear, onFocusLayer })`. The props are the same as today's `CoreSkillsBook`, and the export is the default export.
  - `USED_IN_LIMIT = 4`.

**Behaviour:**
- **Tabs:** one per `getSkillPalette()` group (Languages, Frontend, Backend, Data). `done` when the layer's slot is filled; `muted` when the layer is not in `openLayers` and not filled. The active tab is the index of `focusedLayer`, or 0. A tab click calls `onFocusLayer(layer)`.
- **Left page:** a heading with the category label, then one row per skill. A row is a `<button>` showing the icon image (alt "") and the label.
  - Its state is one of:
    - **chosen:** `slots[layer] === id`
    - **usable:** no chosen skill, and the skill is in `getValidOptions(slots, layer)`, with the layer open
    - **blocked:** otherwise
  - The selected row has `aria-pressed="true"`.
  - Usable rows are `draggable` and set `SKILL_DRAG_KEY` to the id on dragstart.
  - Clicking a row only selects it.
- **Default selection** on each tab, and whenever the tab changes: the chosen skill, else the first usable one, else the first row.
- **Right page:**
  - The selected skill's label as a heading and its `description`.
  - A "Used in" line: up to 4 project titles, then "+N more" when there are more. Omit the line when no project uses the skill.
  - The button:
    - **usable:** "Place in circle" calls `onPlace(layer, id)`.
    - **chosen:** "Remove from circle" calls `onClear(layer)`.
    - **blocked:** a disabled "Place in circle" with the note "Not available with the current circle".
- **Leather:** `<Collectible id="leather" size={28} />` sits in the Frontend spread's left-page footer corner.

- [ ] **Step 1: Write the failing tests** (RTL, real `SKILLS` and `projects`)

```ts
test("clicking a row selects it and does not place it", async () => {
  // render on language, nothing placed; click "TypeScript" row
  expect(onPlace).not.toHaveBeenCalled();
  expect(screen.getByRole("heading", { name: "TypeScript" })).toBeTruthy();
  expect(screen.getByText(SKILLS.typescript.description)).toBeTruthy();
});
test("Place in circle places the selected skill", async () => { /* click row, click Place → onPlace("language","typescript") */ });
test("a chosen skill offers Remove, and flips back when cleared", () => {
  // slots {language:"typescript"} → button "Remove from circle" → click → onClear("language")
  // rerender with slots {} → button "Place in circle"
});
test("a blocked skill cannot be placed", () => { /* slots that make a language invalid → its Place disabled + note text */ });
test("Used in caps at 4 names", async () => {
  // select javascript (13 projects) → 4 project titles visible and "+9 more"
});
test("changing tab resets the selection to the new tab's default", () => {
  // select TypeScript, rerender with focusedLayer "frontend" → heading is the frontend default, not TypeScript
});
test("tab click focuses its layer", async () => { /* click "Backend" tab → onFocusLayer("backend") */ });
test("usable rows are draggable with the skill id", () => { /* fireEvent.dragStart with dataTransfer mock → setData(SKILL_DRAG_KEY,"typescript") */ });
```

  Use the real count for "+N more": `getProjectsUsingSkill("javascript").length - 4`. Don't hard-code 9.

- [ ] **Step 2: Run** `npx vitest run app/skills/book/CoreBook.test.tsx`. Expected: FAIL, because the module is not found.
- [ ] **Step 3: Implement.** Keep the selection state as `{ layer, id } | null` and adjust it during render when the layer changes, not in an effect, because lint forbids setState in effects.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit:** `git commit -m "Add the core spellbook with descriptions and Place"`

---

### Task 6: Flair book and flair card

**Files:**
- Create: `app/skills/book/FlairBook.tsx`, `app/skills/book/FlairCard.tsx`
- Test: `app/skills/book/FlairBook.test.tsx`

**Interfaces:**
- Consumes: `SpellBook` (Task 4), `paginateFlair`, `spreadOfPage` (Task 3), `getProjectFlair`, `FLAIR_LAYER_COLORS`, `SKILLS[id].description`.
- Produces:
  - `FlairBook({ active }: { active?: Project })` (default export)
  - `FlairCard({ id, onClose }: { id: SkillId; onClose: () => void })`

**Behaviour:**
- **Navigation:** no tabs. Spread 0 is the contents page on the left and page 1 on the right. `footer.label` is the page numbers shown, and ‹ › move one spread at a time.
- **Contents page:**
  - A "Contents" heading, then one `<button>` per category showing its label and its `starts[layer]` page number.
  - Clicking an entry turns to `spreadOfPage(starts[layer])`.
- **Content pages:**
  - A header row renders as a small heading.
  - A skill row is a `<button>` with a shard and the label. Rows the active project pulls into orbit (`getProjectFlair(active)`) are dimmed and marked with `data-pulled`.
- **Flair card:**
  - Clicking a skill row opens `FlairCard` over the spread, via SpellBook's `children`.
  - The card is a small plum card with a parchment border, the shard, the name and the description, plus a ✕ "Close" button.
  - It has `role="dialog"`, `aria-modal="false"` and `aria-labelledby` set to the name.
  - On open, focus moves to the card's Close button.
  - Esc, ✕ or a click outside the card closes it, and focus returns to the row that opened it.
  - Turning the spread closes the card.

- [ ] **Step 1: Write the failing tests**

```ts
test("contents lists every category with its start page", () => { /* for each getFlairPalette group: button with label and starts[layer] */ });
test("a contents entry turns to that category", async () => { /* click "Practices" → heading "Practices" visible */ });
test("clicking a flair opens its card; Esc closes and returns focus", async () => {
  // open Docker's spread, click row "Docker" → dialog name "Docker", text SKILLS.docker.description
  // keyboard Escape → no dialog; document.activeElement is the "Docker" row
});
test("turning the page closes the card", async () => { /* open a card, click "Next page" → no dialog */ });
test("flair pulled by the active project is dimmed", () => {
  // active = a project with flair; its first flair row has data-pulled
});
```

- [ ] **Step 2: Run** `npx vitest run app/skills/book/FlairBook.test.tsx`. Expected: FAIL, because the module is not found.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit:** `git commit -m "Add the flair spellbook with contents and flair cards"`

---

### Task 7: Wire into the page

**Files:**
- Modify: `app/skills/page.tsx`
- Delete: `app/skills/Book.tsx`, `app/skills/CoreSkillsBook.tsx`, `app/skills/FlairBook.tsx`. Move any CSS used only by them out of `globals.css`, and keep the `page-fwd` / `page-back` keyframes.

**Behaviour:**
- **One book at a time on every screen size:** `displayBook` chooses `CoreBook` or `FlairBook`. Remove the `md:flex` that shows both.
- **Toggles:**
  - The phone toggle stays the icon-only button at the bottom-right of the circle section (`md:hidden`).
  - Desktop gets a second button under the book, right-aligned (`hidden md:flex`). It shows the same icon plus a label naming the other book: "Open flair book" while core is shown, and "Open core book" while flair is shown.
  - Both buttons use that text as their `aria-label` and the same handler.
- **Phone layout:** the circle section takes the remaining height. The book area has a fixed height of at most 300px at 390×844, including the tabs and the footer. The book never scrolls.
- **Desktop layout:**
  - The circle stays in the left half.
  - The book is vertically centred in the right half, with horizontal padding that keeps it clear of the right edge (about 3–5rem), and a max-width of about 40rem.
  - The overall layout should balance against the circle, as in the v2 mockup.
- **Reset focus:** `handleReset` keeps focusing the core book's first tab (`coreBookRef`). It is a no-op while the flair book is shown.

- [ ] **Step 1: Implement**, then delete the old files.
- [ ] **Step 2: Run** `npm test`, `npx tsc --noEmit -p .` and `npx eslint app/skills lib components`.
  - Expected: all PASS and tsc clean.
  - Lint may show only the known items: TitleScreen.tsx refs-during-render, CollectiblesContext.tsx:51 and the DraggableCart.tsx:154 warning.
- [ ] **Step 3: Commit:** `git commit -m "Show one spellbook at a time with a labelled toggle"`

---

### Task 8: Build and visual check

**Files:** none in the repo. Screenshots go to the session scratchpad.

- [ ] **Step 1: Run** `npm run build`. Expected: it compiles, and `/skills` is static (○).
- [ ] **Step 2: Phone check.** Drive headless Chrome over CDP against the dev server at 390×844, DPR 2, with `sessionStorage["title-screen:skills"]="1"`. Check each of these:
  - The book's total height is at most 300px.
  - Every book page has `scrollHeight <= clientHeight` (Review Focus 5). Check the Frontend spread, the JavaScript selection and every flair spread.
  - Clicking a row only selects it. Place puts the skill in the circle. Dragging still works, or `place` is reachable via drop.
  - The leather is visible on the Frontend spread.
  - A flair card opens over the book and closes.
- [ ] **Step 3: Desktop check at 1440×900.** One book shows, clear of the right edge, with the labelled toggle under it. The toggle switches books.
- [ ] **Step 4: Report** the screenshot paths. Fix anything that fails, re-run the step that failed, and commit with a message naming the fix.
