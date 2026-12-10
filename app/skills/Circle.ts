import type { CSSProperties } from "react";
import type { CoreLayer } from "@/lib/projects";

/*
 * Circle geometry
 * ───────────────
 * Everything is derived from one CSS variable, --circle (the circle's diameter),
 * which is set responsively with Tailwind classes on the circle container.
 * Change the sizes in CIRCLE_SIZE and every slot, square, chip and orbit follows.
 */
export const CIRCLE_SIZE = "[--circle:16rem] sm:[--circle:18rem] md:[--circle:20rem]";

export const circleVars = {
  "--slot-r": "calc(var(--circle) * 0.5)", // distance of the 4 layer slots from center
  "--slot-size": "calc(var(--circle) * 0.3)", // slot diameter
  "--orbit-r": "calc(var(--circle) * 0.525)", // orbit radius for flair chips
  "--square": "calc(var(--circle) * 0.7)", // the two rotated squares
  "--core-w": "calc(var(--circle) * 0.4)", // summoned project card width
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

/* dataTransfer key used when dragging a skill chip onto a slot. */
export const SKILL_DRAG_KEY = "skill";