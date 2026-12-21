import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONSOLE_SLOT, NAV_LINKS } from "./navLinks";

const carts = NAV_LINKS.filter((link) => link.href !== CONSOLE_SLOT);

describe("cart labels", () => {
  it.each(carts)("$label uses a flat SVG scene that exists", ({ bgImage }) => {
    expect(bgImage).toMatch(/^\/carts\/[a-z]+\.svg$/);
    expect(fs.existsSync(path.join(__dirname, "..", "public", bgImage))).toBe(true);
  });

  it.each(carts)("$label has its own cart title font", ({ titleClass }) => {
    expect(titleClass).toContain("font-(family-name:--font-cart-");
  });

  it("gives every cart a different title font", () => {
    const fonts = carts.map((link) => link.titleClass.match(/--font-cart-[a-z]+/)?.[0]);
    expect(new Set(fonts).size).toBe(carts.length);
  });
});
