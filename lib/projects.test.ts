import { describe, expect, test } from "vitest";
import { contrastRatio, crystalPalette } from "@/lib/color";
import { SKILLS, getProjectFlair, getProjectFlairEntries, getProjectSkills, getProjectsUsingSkill, projects } from "@/lib/projects";

function hslSaturation(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return 0;
  return (max - min) / (1 - Math.abs(2 * l - 1));
}

describe("project accents", () => {
  test("every project has an accent", () =>
    projects.forEach((p) => expect(p.accent).toMatch(/^#[0-9a-fA-F]{6}$/)));
  test("accents are distinct", () =>
    expect(new Set(projects.map((p) => p.accent.toLowerCase())).size).toBe(projects.length));
  test("accents are real colours, not near-grey", () =>
    projects.forEach((p) => expect(hslSaturation(p.accent)).toBeGreaterThanOrEqual(0.35)));
  test("crystal text passes 4.5:1 on both faces", () =>
    projects.forEach((p) => {
      const c = crystalPalette(p.accent);
      expect(contrastRatio(c.face, c.faceText)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.backFace, c.backText)).toBeGreaterThanOrEqual(4.5);
    }));
});

describe("flair entries", () => {
  test("PartyUp flair carries its layers", () => {
    const partyup = projects.find((p) => p.id === "partyup")!;
    const e = getProjectFlairEntries(partyup);
    expect(e).toContainEqual({ id: "jwt", layer: "auth" });
    expect(e).toContainEqual({ id: "anthropic", layer: "integration" });
    expect(e.map((x) => x.id)).toEqual(getProjectFlair(partyup));
  });
});

describe("skill descriptions", () => {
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
    expect(getProjectsUsingSkill("javascript")).toHaveLength(
      projects.filter((p) => getProjectSkills(p).has("javascript")).length,
    );
  });
});
