import { act, renderHook } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { getValidOptions, type Project } from "@/lib/projects";
import { pickActiveIndex, useSkillCircle } from "./useSkillCircle";

const mk = (id: string) => ({ id }) as Project;
const [a, b, c] = [mk("a"), mk("b"), mk("c")];

describe("pickActiveIndex", () => {
  test("finds the active id", () => expect(pickActiveIndex([a, b, c], "b")).toBe(1));
  test("falls back to the middle when id is gone", () => {
    expect(pickActiveIndex([a, c], "x")).toBe(0);
    expect(pickActiveIndex([a, b, c], "x")).toBe(1);
  });
  test("empty list gives 0", () => expect(pickActiveIndex([], "b")).toBe(0));
  test("null id picks the middle", () => {
    const list = [a, b, c, mk("d"), mk("e")];
    expect(pickActiveIndex(list.slice(0, 1), null)).toBe(0);
    expect(pickActiveIndex(list.slice(0, 2), null)).toBe(0);
    expect(pickActiveIndex(list.slice(0, 3), null)).toBe(1);
    expect(pickActiveIndex(list.slice(0, 4), null)).toBe(1);
    expect(pickActiveIndex(list, null)).toBe(2);
  });
});

describe("useSkillCircle stepping", () => {
  test("step clamps at both ends", () => {
    const { result } = renderHook(() => useSkillCircle());
    act(() => result.current.place("language", "javascript"));
    const n = result.current.summoned.length;
    expect(n).toBeGreaterThan(1);
    for (let i = 0; i < n + 2; i++) act(() => result.current.step(-1));
    expect(result.current.activeIndex).toBe(0);
    for (let i = 0; i < n + 2; i++) act(() => result.current.step(1));
    expect(result.current.activeIndex).toBe(n - 1);
    expect(result.current.active).toBe(result.current.summoned[n - 1]);
  });

  test("select and reset", () => {
    const { result } = renderHook(() => useSkillCircle());
    act(() => result.current.place("language", "javascript"));
    act(() => result.current.select(1));
    expect(result.current.activeIndex).toBe(1);
    act(() => result.current.reset());
    // Same set comes back: reset must have cleared the stale active id.
    act(() => result.current.place("language", "javascript"));
    expect(result.current.activeIndex).toBe(Math.floor((result.current.summoned.length - 1) / 2));
  });

  test("a project that left the set does not become active again when it returns", () => {
    const { result } = renderHook(() => useSkillCircle());
    act(() => result.current.place("language", "javascript"));
    const ids = result.current.summoned.map((p) => p.id);
    expect(ids.length).toBeGreaterThan(1);
    act(() => result.current.select(ids.length - 1));
    const kept = ids[ids.length - 1];
    expect(result.current.active?.id).toBe(kept);
    // Clear the slot so the active project leaves, then bring the same slot back.
    act(() => result.current.clearSlot("language"));
    act(() => result.current.place("language", "javascript"));
    const mid = Math.floor((ids.length - 1) / 2);
    expect(result.current.activeIndex).toBe(mid);
    expect(result.current.active?.id).toBe(ids[mid]);
  });
});

describe("useSkillCircle placing", () => {
  test("placing advances to the next open layer", () => {
    const { result } = renderHook(() => useSkillCircle());
    act(() => result.current.focusLayer("language"));
    act(() => result.current.place("language", "typescript"));
    expect(result.current.focusedLayer).toBe(result.current.openLayers[0]);
    expect(result.current.focusedLayer).not.toBe("language");
  });

  test("placing stays put when nothing is open", () => {
    const { result } = renderHook(() => useSkillCircle());
    // Fill every layer greedily; the last placement leaves nothing open.
    for (const l of ["frontend", "backend", "database", "language"] as const) {
      const first = [...getValidOptions(result.current.slots, l)][0];
      if (first) act(() => result.current.place(l, first));
    }
    expect(result.current.openLayers).toHaveLength(0);
    expect(result.current.focusedLayer).toBe("language");
  });
});
