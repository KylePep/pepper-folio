import { describe, expect, it } from "vitest";
import {
  PARCHMENT,
  PLUM,
  contrastRatio,
  crystalPalette,
  mixHex,
  textOn,
} from "./color";

describe("color helpers", () => {
  it("computes WCAG contrast", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1);
    expect(contrastRatio(PARCHMENT, PLUM)).toBeCloseTo(15.0, 1);
  });

  it("mixes hex colours", () => {
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
  });

  it("picks readable text", () => {
    expect(textOn("#18b0b0")).toBe(PLUM);
    expect(textOn("#116979")).toBe(PARCHMENT);
  });

  it("builds a readable crystal palette", () => {
    const p = crystalPalette("#DE7119");
    expect(p.face.toLowerCase()).toBe("#de7119");
    expect(contrastRatio(p.face, p.faceText)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(p.backFace, p.backText)).toBeGreaterThanOrEqual(4.5);
    expect(p.bevels).toHaveLength(6);
  });

  it("derives dark back bevels from the back face", () => {
    const p = crystalPalette("#DE7119");
    expect(p.backBevels).toHaveLength(6);
    const shades = [0.35, 0.15, -0.25, -0.45, -0.3, 0.05];
    shades.forEach((t, i) => {
      expect(p.backBevels[i]).toBe(
        t >= 0 ? mixHex(p.backFace, "#ffffff", t) : mixHex(p.backFace, "#000000", -t),
      );
      expect(contrastRatio(p.backBevels[i], "#000000")).toBeLessThan(
        contrastRatio(p.bevels[i], "#000000"),
      );
    });
  });
});
