import type { ReactNode } from "react";

/* ------------------------------------------------------------------
   ART — point a key at a PNG in /public to replace its placeholder.
   e.g. stone: '/dungeon/stone.png'
   Leave it null and a generated placeholder is drawn instead.

   Sizes the room expects (draw at 1x, CSS scales them up):
     stone, wood, beam : 32×32 seamless tiles (shown at 4x)
     torch             : 16×16 strip, two 8×16 frames side by side
     window            : frame + bars with a transparent opening. Shown at 4x:
                         4px of frame around the opening, so 58×68 for the
                         default 200×240 opening below
     sky               : the backdrop seen through the window, 128×96 (shown at 4x;
                         it hangs further back, so it reads a little smaller)
     objects           : any size, stretched to the w/h of their hobby
------------------------------------------------------------------- */
export const ART = {
  stone: null,
  wood: null,
  beam: null,
  torch: null,
  window: null,
  sky: null,
  scroll: null,
  rack: null,
  bench: null,
} satisfies Record<string, string | null>;

export type ArtKey = keyof typeof ART;

/* ------------------------------------------------------------------
   WINDOW — a hole in the back wall (900 × 480) looking out onto ART.sky.
   x/y/w/h: the opening, in back-wall pixels.
   depth: how far behind the wall the backdrop hangs. Bigger = more parallax
          as the camera sways, and the backdrop reads as further away.
   Set WINDOW to null to brick it up.
------------------------------------------------------------------- */
export const WINDOW: {
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
} | null = {
  x: 350,
  y: 70,
  w: 200,
  h: 240,
  depth: 600,
};

/* ------------------------------------------------------------------
   TORCHES — wall torches. x/y = top-left of the 48×96 sprite, in the same
   surface coordinates as HOBBIES below. Each one lights the room around it.
------------------------------------------------------------------- */
export const TORCHES: {
  surface: "back" | "left" | "right";
  x: number;
  y: number;
}[] = [
    { surface: "back", x: 150, y: 150 },
    { surface: "back", x: 702, y: 150 },
    { surface: "left", x: 356, y: 110 },
    { surface: "right", x: 400, y: 110 },
  ];

/* ------------------------------------------------------------------
   HOBBIES — one entry per clickable object in the room.

   surface:
     'back'  — hangs on the back wall      (900 × 480)
     'left'  — back half of the left wall  (500 × 480; x=0 is mid-wall, x=500 the back corner)
     'right' — back half of the right wall (500 × 480; x=0 is the back corner, x=500 mid-wall)
     'floor' — stands in the room and turns to face you (Doom-style billboard)
               x = left/right from centre (−450…450), z = depth (−500 back … 500 front)

   yaw / pitch: where the camera turns (degrees) when this one is focused or opened.
------------------------------------------------------------------- */
type Placement =
  | { surface: "back" | "left" | "right"; x: number; y: number }
  | { surface: "floor"; x: number; z: number };

export type Hobby = Placement & {
  id: string;
  label: string;
  art: ArtKey;
  w: number;
  h: number;
  yaw: number;
  pitch: number;
  content: ReactNode;
};

export const HOBBIES: Hobby[] = [
  {
    id: "dragon-ball",
    label: "Dragon Ball",
    art: "scroll",
    surface: "right",
    x: 150,
    y: 64,
    w: 192,
    h: 256,
    yaw: 20,
    pitch: 2,
    content: (
      <>
        <p>
          Which saga hooked you, the characters you&apos;d defend in an
          argument, fan art you&apos;ve drawn, and why it still matters to you.
        </p>
      </>
    ),
  },
  {
    id: "hema",
    label: "HEMA · longsword",
    art: "rack",
    surface: "left",
    x: 50,
    y: 110,
    w: 256,
    h: 192,
    yaw: -20,
    pitch: 0,
    content: (
      <>
        <p>
          How long you&apos;ve fenced, the treatise or tradition you train from,
          your club, and your favorite technique.
        </p>
      </>
    ),
  },
  {
    id: "leather",
    label: "Leather craft",
    art: "bench",
    surface: "floor",
    x: 230,
    z: -100,
    w: 256,
    h: 192,
    yaw: 14,
    pitch: -4,
    content: (
      <>
        <p>
          Projects you&apos;ve made, your tools, what you&apos;re learning next,
          and maybe a small gallery of finished pieces.
        </p>
      </>
    ),
  },
];
