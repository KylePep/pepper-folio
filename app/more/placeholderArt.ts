import type { ArtKey } from "./hobbies";

/* Stand-in pixel art, drawn to tiny canvases in the browser.
   Delete this file once every ART entry in hobbies.tsx points at a PNG. */

type Px = (x: number, y: number, col: string, w?: number, h?: number) => void;

let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const draw = (
  w: number,
  h: number,
  fn: (p: Px) => void,
  after?: (g: CanvasRenderingContext2D) => void,
) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  fn((x, y, col, ww = 1, hh = 1) => {
    g.fillStyle = col;
    g.fillRect(x, y, ww, hh);
  });
  after?.(g);
  return c.toDataURL();
};

// Only art without a PNG yet needs a painter here; anything else falls back to a checkerboard.
const painters: Partial<Record<ArtKey, () => string>> = {
  stone: () =>
    draw(32, 32, (p) => {
      p(0, 0, "#231f2b", 32, 32);
      for (let r = 0; r < 4; r++) {
        const off = r % 2 ? 8 : 0;
        for (let c = 0; c < 2; c++) {
          const shade = ["#5a5268", "#524a5f", "#4b4457", "#615871"][
            (rnd() * 4) | 0
          ];
          const specks = [...Array(5)].map(
            () =>
              [
                1 + ((rnd() * 14) | 0),
                1 + ((rnd() * 5) | 0),
                rnd() < 0.5 ? "rgba(0,0,0,.22)" : "rgba(255,255,255,.1)",
              ] as const,
          );
          for (const bx of [c * 16 + off, c * 16 + off - 32]) {
            const by = r * 8;
            p(bx + 1, by + 1, shade, 15, 6);
            p(bx + 1, by + 1, "rgba(255,255,255,.14)", 15, 1);
            p(bx + 1, by + 6, "rgba(0,0,0,.3)", 15, 1);
            specks.forEach(([x, y, col]) => p(bx + x, by + y, col));
          }
        }
      }
    }),

  wood: () =>
    draw(32, 32, (p) => {
      for (let r = 0; r < 4; r++) {
        const y = r * 8;
        p(0, y, ["#5c3b23", "#553620", "#62402a", "#4f321e"][r], 32, 8);
        p(0, y, "rgba(255,255,255,.08)", 32, 1);
        p(0, y + 7, "#2a1a0f", 32, 1);
        const seam = (r * 11 + 5) % 32;
        p(seam, y, "#2a1a0f", 1, 8);
        for (let i = 0; i < 6; i++)
          p(
            (rnd() * 32) | 0,
            y + 1 + ((rnd() * 5) | 0),
            "rgba(0,0,0,.25)",
            2 + ((rnd() * 3) | 0),
            1,
          );
        p((seam + 3) % 32, y + 3, "#9a8a7a");
        p((seam + 28) % 32, y + 3, "#9a8a7a");
      }
    }),

  beam: () =>
    draw(32, 32, (p) => {
      p(0, 0, "#17111a", 32, 32);
      for (const y of [4, 20]) {
        p(0, y, "#3b2a20", 32, 8);
        p(0, y, "#54402f", 32, 1);
        p(0, y + 7, "#1c130e", 32, 1);
        for (let i = 0; i < 4; i++)
          p((rnd() * 30) | 0, y + 2 + ((rnd() * 4) | 0), "#2c1f17", 3, 1);
      }
    }),

  torch: () =>
    draw(16, 16, (p) => {
      for (const f of [0, 1]) {
        const o = f * 8;
        p(o + 3, 8, "#6a4428", 2, 8);
        p(o + 3, 8, "#8a5a34", 1, 8);
        p(o + 1, 9, "#555", 6, 1);
        p(o + 1, 10, "#333", 6, 1);
        const flame = f
          ? [
              [3, 1, 2, 1],
              [2, 2, 4, 1],
              [2, 3, 4, 2],
              [1, 5, 6, 2],
              [2, 7, 4, 1],
            ]
          : [
              [4, 0, 1, 1],
              [3, 1, 2, 2],
              [2, 3, 4, 2],
              [1, 5, 6, 2],
              [2, 7, 4, 1],
            ];
        flame.forEach(([x, y, w, h]) => p(o + x, y, "#f07a1c", w, h));
        p(o + 3, 4, "#ffd54a", 2, 3);
        p(o + 3, 6, "#fff3b0", 2, 1);
      }
    }),

  window: () =>
    draw(
      58,
      68,
      (p) => {
        // stone surround, 4px thick, with a deeper sill
        p(0, 0, "#3a3442", 58, 68);
        p(0, 0, "#6e6680", 58, 1);
        p(0, 0, "#6e6680", 1, 68);
        p(1, 1, "#5d5668", 56, 2);
        p(1, 1, "#5d5668", 2, 66);
        p(55, 1, "#2a2533", 2, 66);
        p(0, 64, "#7a7290", 58, 2);
        p(0, 66, "#231f29", 58, 2);
        for (let y = 6; y < 62; y += 8) {
          p(0, y, "#231f29", 4, 1);
          p(54, y + 4, "#231f29", 4, 1);
        }
        // iron bars (the opening itself is cleared afterwards): 3 vertical, 1 horizontal
        for (const x of [16, 28, 40]) {
          p(x, 4, "#1a1720", 2, 60);
          p(x, 4, "#4a4458", 1, 60);
        }
        p(4, 30, "#1a1720", 50, 2);
        p(4, 30, "#4a4458", 50, 1);
      },
      (g) => {
        // punch the opening, then redraw the bars over it
        const bars = g.getImageData(0, 0, 58, 68);
        g.clearRect(4, 4, 50, 60);
        for (const x of [16, 28, 40]) g.putImageData(bars, 0, 0, x, 4, 2, 60);
        g.putImageData(bars, 0, 0, 4, 30, 50, 2);
      },
    ),

  sky: () =>
    draw(128, 96, (p) => {
      const bands = [
        "#0b0a24",
        "#121035",
        "#1b1746",
        "#272057",
        "#362a66",
        "#4a3470",
        "#5e3d74",
      ];
      bands.forEach((col, i) => p(0, i * 9, col, 128, 9));
      // dithered band edges
      for (let i = 1; i < bands.length; i++)
        for (let x = i % 2; x < 128; x += 2) p(x, i * 9 - 1, bands[i]);
      for (let i = 0; i < 70; i++) {
        const x = (rnd() * 128) | 0;
        const y = (rnd() * 50) | 0;
        p(x, y, rnd() < 0.2 ? "#fff6d8" : "#a9a3d6");
      }
      // moon
      for (let y = -6; y <= 6; y++)
        for (let x = -6; x <= 6; x++)
          if (x * x + y * y <= 36)
            p(92 + x, 20 + y, x + y > 4 ? "#d8cfa8" : "#f5edc8");
      p(90, 18, "#d8cfa8", 2, 2);
      p(94, 23, "#d8cfa8", 1, 1);
      // far mountains
      for (let x = 0; x < 128; x++) {
        const h = 18 + Math.round(Math.sin(x / 9) * 5 + Math.sin(x / 4.3) * 2);
        p(x, 96 - h - 22, "#2b2350", 1, h + 22);
      }
      // near hills + pines
      for (let x = 0; x < 128; x++) {
        const h = 14 + Math.round(Math.sin(x / 14 + 1) * 4);
        p(x, 96 - h, "#17122e", 1, h);
      }
      for (let i = 0; i < 14; i++) {
        const x = (rnd() * 124) | 0;
        const base = 96 - 14;
        const t = 6 + ((rnd() * 6) | 0);
        for (let k = 0; k < t; k++)
          p(x - (k >> 2) + 2, base - t + k, "#0e0a1f", 1 + (k >> 2) * 2, 1);
      }
    }),

  desk: () =>
    draw(32, 32, (p) => {
      // dark walnut boards running left-right
      for (let r = 0; r < 4; r++) {
        const y = r * 8;
        p(0, y, ["#3a2216", "#331e13", "#40271a", "#2e1b11"][r], 32, 8);
        p(0, y, "rgba(255,255,255,.07)", 32, 1);
        p(0, y + 7, "#1c0f09", 32, 1);
        for (let i = 0; i < 5; i++)
          p(
            (rnd() * 30) | 0,
            y + 2 + ((rnd() * 4) | 0),
            "rgba(0,0,0,.28)",
            3 + ((rnd() * 4) | 0),
            1,
          );
      }
    }),

  resume: () =>
    draw(26, 33, (p) => {
      p(0, 0, "#d9cfb8", 26, 33); // paper
      p(1, 1, "#efe7d4", 24, 31);
      p(25, 1, "#bfb39a", 1, 32); // page edge shadow
      p(0, 32, "#bfb39a", 26, 1);
      p(3, 3, "#8a6a4a", 6, 7); // photo
      p(4, 4, "#b08a64", 4, 3);
      p(11, 4, "#3a2a22", 11, 2); // name
      p(11, 7, "#8a7a6a", 8, 1);
      p(3, 12, "#b8432e", 20, 1); // accent rule
      for (const y of [15, 17, 19, 23, 25, 27, 29])
        p(3, y, "#9a8c7a", y % 4 === 3 ? 14 : 19, 1);
      p(3, 21, "#3a2a22", 7, 1); // section heading
    }),

  scroll: () =>
    draw(24, 32, (p) => {
      const rod = (y: number) => {
        p(0, y, "#3b2414", 24, 2);
        p(0, y, "#6a4428", 24, 1);
        p(0, y - 1, "#2a1a0f", 2, 4);
        p(22, y - 1, "#2a1a0f", 2, 4);
      };
      p(2, 3, "#e9d6a8", 20, 26);
      p(2, 3, "#c9b07a", 1, 26);
      p(21, 3, "#c9b07a", 1, 26);
      p(2, 28, "#c9b07a", 20, 1);
      for (let a = 0; a < 12; a++) {
        const t = (a / 12) * Math.PI * 2;
        p(
          12 + Math.round(Math.cos(t) * 8),
          13 + Math.round(Math.sin(t) * 8),
          "#f5a83a",
        );
      }
      for (let y = -6; y <= 6; y++)
        for (let x = -6; x <= 6; x++) {
          const d = x * x + y * y;
          if (d <= 36)
            p(
              12 + x,
              13 + y,
              d <= 9 ? "#fff3b0" : d <= 20 ? "#ffd54a" : "#f08a24",
            );
        }
      [22, 24, 26].forEach((y, i) => p(5 + i, y, "#7a5a3a", 14 - i * 2, 1));
      rod(1);
      rod(29);
    }),

  rack: () =>
    draw(32, 24, (p) => {
      p(6, 2, "#3e2716", 20, 21);
      p(7, 3, "#6b4428", 18, 19);
      p(7, 3, "#8a5a34", 18, 1);
      const sword = (x0: number, dx: number, perp: number) => {
        for (let i = 0; i <= 20; i++) {
          const x = x0 + dx * i;
          const y = 21 - i;
          if (i === 0) p(x, y, "#d9b44a");
          else if (i < 4) p(x, y, "#3a2414");
          else if (i === 4)
            for (let k = -3; k <= 3; k++) p(x + k, y + k * perp, "#9aa4b2");
          else {
            p(x, y, "#dfe6ee");
            p(x + dx, y, "#8f99a6");
          }
        }
      };
      sword(5, 1, 1);
      sword(26, -1, -1);
    }),

  bench: () =>
    draw(32, 24, (p) => {
      p(2, 12, "#4a2f1b", 3, 12);
      p(27, 12, "#4a2f1b", 3, 12);
      p(4, 19, "#4a2f1b", 24, 2);
      p(0, 9, "#7a5232", 32, 3);
      p(0, 9, "#9a6a42", 32, 1);
      p(0, 11, "#4a2f1b", 32, 1);
      p(9, 6, "#a0612e", 12, 3);
      p(8, 7, "#a0612e", 1, 2);
      p(21, 6, "#8a5228", 1, 2);
      p(10, 5, "#b8743a", 9, 1);
      for (let x = 10; x < 20; x += 2) p(x, 7, "#f0dcae");
      p(22, 3, "#c9b07a", 6, 3);
      p(22, 3, "#e3cf9a", 6, 1);
      p(24, 6, "#6a4428", 2, 3);
      p(4, 5, "#9aa4b2", 1, 2);
      p(4, 7, "#6a4428", 1, 2);
    }),
};

// magenta checkerboard: "this slot has neither a PNG nor a placeholder"
const missing = () =>
  draw(8, 8, (p) => {
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) p(x, y, (x + y) % 2 ? "#ff00ff" : "#000000");
  });

export function makePlaceholderArt(keys: ArtKey[]) {
  seed = 7;
  return Object.fromEntries(
    keys.map((k) => [k, (painters[k] ?? missing)()]),
  ) as Record<ArtKey, string>;
}