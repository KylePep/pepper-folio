# Magic book: the skill books on /skills

Date: 2026-12-20
Status: approved by the owner on the mockups. This document is not yet reviewed in full.
Mockups: `docs/superpowers/specs/2026-12-20-magic-book/book-layout.html` (core spread, first flair idea) and `book-layout-v2.html` (flair popup, desktop). Where the two differ, v2 is the approved one.

## Why

The /skills page has two "books" of skills next to the summoning circle: the core book and the flair book. Right now they:

- **crowd the phone layout.** They take height that the circle needs, and the circle looks cramped.
- **scroll inside themselves.** The page body is a fixed-height scroll box (`h-40 overflow-y-auto` on phones).
- **feel sparse.** A core category has at most 5 skills, shown as a loose grid of tiles.
- **hug the right edge on desktop**, two books side by side. The page feels lopsided.
- **say nothing about a skill except its name**, and clicking one immediately places it and jumps to the next page.

The owner wants the books to feel like a video-game spellbook, to give each tech a little more substance, and to free up height for the circle.

## Goals

- One book visible at a time, on phones and desktop, with a toggle between core and flair.
- No scrolling inside a book, at any screen size. Content is split into pages instead.
- The book is shorter on phones, so the circle has room.
- On desktop the book is pulled in from the right edge, balancing the circle.
- **Core book:** each tech is a row (icon, then name). Selecting a tech shows a very short description and the projects that use it, plus a button to place it in the circle.
- **Flair book:** a contents page, then category pages of plain lists. Tapping a flair shows a small card with its name and a one-line description.
- Page turns read as lifting the right-hand page and laying it down on the left (right → left).

## Non-goals

- A new way to view projects. The map is the source of truth, and the book only lists which projects use a tech.
- Changes to the summoning circle, the crystals, the flair orbit or the pause modal.
- An open/close book animation. It would be nice, but the layout comes first. It can be added later if it is cheap.

## Anti-goals (a failure even if it works)

- Any scroll box inside the book.
- Long descriptions. Each one is a line or two, not a paragraph.
- The phone layout feeling more crowded than it does today.
- The flair book getting as much weight as the core book. The owner considers flair "coverage", and few visitors will look at it on its own.

## Constraints

- Existing stack: Next.js 16 / React 19 / Tailwind v4. Read `node_modules/next/dist/docs/` before writing Next-specific code (`AGENTS.md`).
- **Palette tokens** (`app/globals.css`): parchment `#f4ecd8`, plum `#1b1626`, ink `#3f3222`.
- **Fonts:** headings `font-pixel-mono` (Press Start 2P); body and list text `font-pixel-sans` (VT323).
- **Icons:** the `@hackernoon/pixel-icon-library` font (`hn hn-*`), already loaded. Core skills already have image icons in `SKILLS[id].icon`.
- Flair skills have no icons. They use the coloured diamond shard from the crystals work (`.flair-shard`, coloured by `FLAIR_LAYER_COLORS[layer]`).
- **Reduced motion:** with `prefers-reduced-motion: reduce`, page turns swap instantly.
- **Tests:** Vitest + React Testing Library (`npm test`). Run from an uppercase `C:\` path on this machine.

## How it works (decided with the owner)

### Layout

- **Phone:** the circle is on top and the book below, at a fixed height with no inner scroll. The mockup uses about 330px for the circle area and about 260–290px for the book on a 390×844 screen. The toggle is the existing book icon at the bottom-right of the circle area, icon only, as today.
- **Desktop:** the circle is in the left half. One book sits in the right half, roughly as wide as today's two books together, with clear space from the right edge so the page feels balanced.
  - The toggle sits under the book, right-aligned, as the book icon plus a short text label.
  - The label names the *other* book: "Open flair book" while the core book shows, and "Open core book" while the flair book shows.
  - The decision is the owner's; the exact wording is the builder's call.
- **Both books are a two-page spread:** a left page and a right page with a spine between them, inside a plum cover, with parchment pages and ink text (see the mockups).

### Core book

- **Tabs:** along the top, one per core category: Languages, Frontend, Backend, Data. These are the four layers that `getSkillPalette()` returns. Tabs keep today's markers: ✓ when that category's slot is filled, and dimmed while it is locked.
- **Left page:** the category's skills as rows, an icon followed by the name, in one column. The largest category has 5 rows, which fits without scrolling.
- **Row states:** today's states carry over:
  - **chosen** (placed in the circle)
  - **usable**
  - **blocked** (not compatible with the current slots)
  - **selected**, which is new: the row whose details show on the right
- **Right page:** shows the selected tech:
  - its name
  - a very short description
  - "Used in" with the projects that use it, as plain names
  - a **Place in circle** button
- **Clicking a row only selects it.** It no longer places the skill and no longer jumps to the next page. To move on, the visitor taps another tab.
- **Dragging a row onto the circle still places it**, as chips can be dragged today.
- **Ring and tab stay linked:** clicking a ring in the circle still opens that category's tab, through the existing `focusedLayer` link.
- **Page turns:** changing tabs turns the page right → left: the right page lifts and lands on the left, revealing the new spread. Going back to an earlier tab may turn the other way.

### Flair book

- **No tabs.** The first spread is a contents page: each flair category with the page it starts on. Tapping an entry turns to that page.
- **Page headers:** each category starts with a header on its page.
- **Pagination:**
  - Small categories can share a page. Big ones run across several pages: Cloud & DevOps has 10 entries and Practices has 12.
  - Pages fill left page, then right page, then the next spread.
  - The ‹ › buttons at the foot move one spread at a time.
- **Rows:** a shard and the name. Flairs that the active crystal has pulled into orbit stay dimmed, as they are today.
- **Flair card:** tapping a flair opens a small card over the book with its shard, name and a one-line description. It closes with ✕, Esc or a tap outside it. Flair cannot be placed in the circle, so the card has no Place button.

### Data

- Every skill gets a one-line `description` in the skill registry (`SKILL_DEFS` in `lib/projects.ts`).
- "Used in" comes from the existing project records: projects whose stack includes the skill, in any layer. It is not stored separately.

## Left to the builder

- The exact sizes, spacing, cover and page styling within the mockups' look.
- The page-turn animation technique.
- How flair categories are packed onto pages. The rule is: never scroll, never split a category's header from its first row.
- Keyboard and screen-reader behaviour, following the usual patterns:
  - tabs as a tablist
  - rows as buttons that can be selected
  - the flair card as a dialog that returns focus to the row it came from
  - the Place button as a normal button
- Whether `components/Modal.tsx` is reused for the flair card or a lighter popover is used.
- Replacing or reworking `app/skills/Book.tsx`, `CoreSkillsBook.tsx` and `FlairBook.tsx` as needed.
- The leather collectible currently sits after the chips on the core book's Frontend page. It must stay findable in the core book.
