/**
 * Width of a crystal at each distance from the active one, as a fraction of
 * the active crystal's width (120px / 54px / 34px in the approved mockup).
 */
export const NEIGHBOUR_SCALES = [1, 0.45, 0.28] as const;

/** How many crystals are shown on each side of the active one. */
export const MAX_PER_SIDE = 2;

export type RowSlot = {
  index: number;
  distance: number;
  scale: number;
  /** Slot centre relative to the active centre, in active-crystal widths. */
  x: number;
  visible: boolean;
};

/**
 * Lays out one slot per project in a row centred on `active`. Neighbours pack
 * outward edge to edge, separated by `gap`. Slots further than MAX_PER_SIDE
 * from the active one are hidden and take up no width.
 */
export function getRowSlots(count: number, active: number, gap = 0.04): RowSlot[] {
  const slots: RowSlot[] = [];
  for (let index = 0; index < count; index++) {
    const distance = Math.abs(index - active);
    const visible = distance <= MAX_PER_SIDE;
    const scale = visible ? NEIGHBOUR_SCALES[distance] : 0;
    slots.push({ index, distance, scale, x: 0, visible });
  }

  for (const side of [-1, 1]) {
    // Walk outward from the active crystal, tracking the running right/left edge.
    let edge = 0.5;
    for (let step = 1; ; step++) {
      const index = active + side * step;
      const slot = slots[index];
      if (!slot) break;
      const halfWidth = slot.scale / 2;
      const centre = edge + gap + halfWidth;
      slot.x = side * centre;
      edge = centre + halfWidth;
    }
  }

  return slots;
}

/**
 * Evenly spaced `offset-distance` percentages around a flair orbit, starting
 * at 0.
 */
export function flairOffsets(count: number): number[] {
  return Array.from({ length: count }, (_, i) => (i * 100) / count);
}
