import { describe, test, expect } from "vitest";
import { flairOffsets, getRowSlots } from "./rowLayout";

describe("getRowSlots", () => {
  test("active slot is centred and neighbours pack outward with gaps", () => {
    const s = getRowSlots(3, 1);
    expect(s.map((x) => x.distance)).toEqual([1, 0, 1]);
    expect(s[1]).toMatchObject({ scale: 1, x: 0, visible: true });
    expect(s[0].x).toBeCloseTo(-(0.5 + 0.04 + 0.45 / 2), 5);
    expect(s[2].x).toBeCloseTo(0.5 + 0.04 + 0.45 / 2, 5);
  });

  test("only MAX_PER_SIDE neighbours on each side are visible", () => {
    const five = getRowSlots(5, 0);
    expect(five.map((x) => x.visible)).toEqual([true, true, true, false, false]);
    expect(five[3].scale).toBe(0);
  });

  test("a single project is alone at the centre", () => {
    expect(getRowSlots(1, 0)).toEqual([
      { index: 0, distance: 0, scale: 1, x: 0, visible: true },
    ]);
  });
});

describe("flairOffsets", () => {
  test("spreads offsets evenly from zero", () => {
    expect(flairOffsets(4)).toEqual([0, 25, 50, 75]);
  });

  test("returns no offsets for zero flairs", () => {
    expect(flairOffsets(0)).toEqual([]);
  });
});
