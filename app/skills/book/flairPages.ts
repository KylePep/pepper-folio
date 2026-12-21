import type { PaletteGroup, SkillId, StackLayer } from "@/lib/projects";

export const FLAIR_ROWS_PER_PAGE = 6;

export type FlairRow =
  | { kind: "header"; layer: StackLayer; label: string }
  | { kind: "skill"; id: SkillId; layer: StackLayer };

/** Pack category headers and skills into book pages. The contents page is
 *  page 0, so `pages[i]` is page i + 1. A header never ends a page; a category
 *  may run onto later pages without repeating its header. */
export function paginateFlair(
  groups: PaletteGroup[],
  rowsPerPage = FLAIR_ROWS_PER_PAGE,
): { pages: FlairRow[][]; starts: Partial<Record<StackLayer, number>> } {
  const pages: FlairRow[][] = [[]];
  const starts: Partial<Record<StackLayer, number>> = {};

  for (const g of groups) {
    if (g.skills.length === 0) continue;
    // header needs room for itself plus at least one skill
    if (pages[pages.length - 1].length + 2 > rowsPerPage) pages.push([]);
    starts[g.layer] = pages.length;
    pages[pages.length - 1].push({ kind: "header", layer: g.layer, label: g.label });
    for (const id of g.skills) {
      if (pages[pages.length - 1].length >= rowsPerPage) pages.push([]);
      pages[pages.length - 1].push({ kind: "skill", id, layer: g.layer });
    }
  }
  return { pages: pages.filter((p) => p.length > 0), starts };
}

/** Spread s shows pages 2s (left) and 2s + 1 (right); spread 0 is [contents, page 1]. */
export function spreadOfPage(page: number): number {
  return Math.floor(page / 2);
}
