import { describe, expect, test } from "vitest";
import { getFlairPalette } from "@/lib/projects";
import { paginateFlair, spreadOfPage } from "./flairPages";

describe("paginateFlair", () => {
  const { pages, starts } = paginateFlair(getFlairPalette());

  test("no page is over the row limit", () =>
    pages.forEach((p) => expect(p.length).toBeLessThanOrEqual(6)));
  test("a header is never the last row on a page", () =>
    pages.forEach((p) => expect(p.at(-1)!.kind).toBe("skill")));
  test("every flair skill appears exactly once", () => {
    const ids = pages.flat().filter((r) => r.kind === "skill").map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(getFlairPalette().flatMap((g) => g.skills).length);
  });
  test("starts point at each header's page", () => {
    for (const g of getFlairPalette())
      expect(
        pages[starts[g.layer]! - 1].some((r) => r.kind === "header" && r.layer === g.layer),
      ).toBe(true);
  });
  test("spreadOfPage pairs pages", () =>
    expect([0, 1, 2, 3, 4].map(spreadOfPage)).toEqual([0, 0, 1, 1, 2]));
});
