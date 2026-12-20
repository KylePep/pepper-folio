import { act, renderHook } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { projects, type Project } from "@/lib/projects";
import { pickActiveIndex, useSkillCircle } from "./useSkillCircle";

const mk = (id: string) => ({ id }) as Project;
const [a, b, c] = [mk("a"), mk("b"), mk("c")];

describe("pickActiveIndex", () => {
  test("finds the active id", () => expect(pickActiveIndex([a, b, c], "b")).toBe(1));
  test("falls back to first when id is gone", () => expect(pickActiveIndex([a, c], "b")).toBe(0));
  test("empty list gives 0", () => expect(pickActiveIndex([], "b")).toBe(0));
  test("null id gives 0", () => expect(pickActiveIndex([a, b], null)).toBe(0));
});

describe("useSkillCircle stepping", () => {
  test("step clamps at both ends", () => {
    const { result } = renderHook(() => useSkillCircle());
    act(() => result.current.place("language", "javascript"));
    const n = result.current.summoned.length;
    expect(n).toBeGreaterThan(1);
    act(() => result.current.step(-1));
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
    expect(result.current.activeIndex).toBe(0);
    expect(projects.length).toBeGreaterThan(0);
  });
});
