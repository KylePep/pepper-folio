import type { CSSProperties } from "react";
import type { CoreLayer } from "@/lib/projects";

/*
 * Circle geometry
 * ───────────────
 * Everything is derived from one CSS variable, --circle (the circle's diameter),
 * which is set responsively with Tailwind classes on the circle container.
 * Change the sizes in CIRCLE_SIZE and every slot and square follows.
 */
/*
 * Below md the page stacks the circle over the book, so the circle shrinks with the height left over.
 *   --book       the book's height (page.tsx): min(300px, 40dvh)
 *   --circle-room  = 83.33dvh - 54.67px - --book - 36px, where
 *       83.33dvh   the page content is h-5/6 of the viewport
 *       54.67px    5/6 of the 57px site header (47.5px) + the 8px pt-2 above the circle section (page.tsx)
 *       36px       the section's py-2 (16px) + the slot overhang below the circle + clearance above the book
 *   The result is floored at 8rem so short landscape screens never collapse the circle to 0.
 * sm (640-767) allows up to 18rem, phones up to 16rem; md and up use the desktop layout (20rem).
 */
export const CIRCLE_SIZE =
  "[--book:min(300px,40dvh)] [--circle-room:calc(83.33dvh_-_54.67px_-_var(--book)_-_36px)] [--circle:max(8rem,min(16rem,var(--circle-room)))] sm:[--circle:max(8rem,min(18rem,var(--circle-room)))] md:[--circle:20rem]";

export const circleVars = {
  "--slot-r": "calc(var(--circle) * 0.5)", // distance of the 4 layer slots from center
  "--slot-size": "calc(var(--circle) * 0.3)", // slot diameter
  "--square": "calc(var(--circle) * 0.7)", // the two rotated squares
} as CSSProperties;

/* Direction of each slot from center: [x, y] unit vector. */
export const SLOT_DIR: Record<CoreLayer, [number, number]> = {
  language: [0, -1], // top
  frontend: [1, 0], // right
  backend: [0, 1], // bottom
  database: [-1, 0], // left
};

export const slotTransform = ([x, y]: [number, number]) =>
  `translate(-50%, -50%) translate(calc(${x} * var(--slot-r)), calc(${y} * var(--slot-r)))`;

export const ORBIT_SECONDS = 28;

/* Border styles shared by the squares and ring. */
export const GLOW_BORDER = "border-yellow-400 shadow-[0_0_40px_rgba(250,204,21,0.35)]";
export const IDLE_BORDER = "border-white/30";

/* dataTransfer key used when dragging a skill onto a slot. */
export const SKILL_DRAG_KEY = "skill";