export const PARCHMENT = "#f4ecd8";
export const PLUM = "#1b1626";

export type CrystalPalette = {
  face: string;
  faceText: string;
  backFace: string;
  backText: string;
  edge: string;
  bevels: [string, string, string, string, string, string];
  /** Same shades as `bevels`, applied to `backFace` so the back stays dark. */
  backBevels: [string, string, string, string, string, string];
};

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.replace(/./g, (c) => c + c) : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.round(v).toString(16).padStart(2, "0"))
      .join("")
  );
}

/** Mix `a` toward `b` by `t` (0..1) in sRGB space. Returns lowercase #rrggbb. */
export function mixHex(a: string, b: string, t: number): string {
  const ca = parseHex(a);
  const cb = parseHex(b);
  return toHex([
    ca[0] + (cb[0] - ca[0]) * t,
    ca[1] + (cb[1] - ca[1]) * t,
    ca[2] + (cb[2] - ca[2]) * t,
  ]);
}

function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two colours. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Whichever of parchment/plum contrasts more with `bg`; ties go to parchment. */
export function textOn(bg: string): typeof PARCHMENT | typeof PLUM {
  return contrastRatio(bg, PARCHMENT) >= contrastRatio(bg, PLUM)
    ? PARCHMENT
    : PLUM;
}

const BEVEL_SHADES = [0.35, 0.15, -0.25, -0.45, -0.3, 0.05];

function shade(hex: string, amount: number): string {
  return amount >= 0
    ? mixHex(hex, "#ffffff", amount)
    : mixHex(hex, "#000000", -amount);
}

export function crystalPalette(accent: string): CrystalPalette {
  const backFace = mixHex(accent, "#000000", 0.72);
  return {
    face: accent,
    faceText: textOn(accent),
    backFace,
    backText: textOn(backFace),
    edge: mixHex(accent, "#ffffff", 0.55),
    bevels: BEVEL_SHADES.map((s) => shade(accent, s)) as CrystalPalette["bevels"],
    backBevels: BEVEL_SHADES.map((s) =>
      shade(backFace, s),
    ) as CrystalPalette["backBevels"],
  };
}
