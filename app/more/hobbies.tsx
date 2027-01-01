import type { ReactNode } from "react";
import type { CollectibleId } from "@/lib/collectiblesData";
import { CONTACT } from "@/lib/contact";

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
     desk              : 32×32 seamless dark-wood tile for the desk (shown at 4x)
     objects           : any size, stretched to the w/h of their hobby
------------------------------------------------------------------- */
export const ART = {
  stone: null,
  wood: null,
  beam: null,
  torch: null,
  window: null,
  sky: null,
  scroll: "/more/DragonBallSpritePoster.png",
  rack: null,
  bench: "/more/LeatherCraft.png",
  desk: null,
  resume: null,
  dog: "/more/SleepingSatch-sheet.png",
  fireplace: "/more/FirePlace-sheet.png",
  rug: "/more/Rug.png",
  sandwich: "/more/PBJKit.png",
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
  x: 250,
  y: 70,
  w: 400,
  h: 200,
  depth: 300,
};

/* ------------------------------------------------------------------
   DESK — a writing desk with a slanted top, and a surface you can put
   things on (surface: "desk" below).
   x/z:    where its centre stands on the floor (same as floor placement)
   w/d:    width (left-right) and depth (front-back)
   height: height of the desktop, before the slanted board
   tilt:   how steeply the writing board rises toward the back, degrees
   turn:   rotate the whole desk, degrees (positive turns it to face left)
   Set DESK to null to remove it.
------------------------------------------------------------------- */
export const DESK: {
  x: number;
  z: number;
  w: number;
  d: number;
  height: number;
  tilt: number;
  turn: number;
} | null = {
  x: 230,
  z: -300,
  w: 375,
  d: 150,
  height: 140,
  tilt: 22,
  turn: 0,
};

/* ------------------------------------------------------------------
   PLACEMENT — how torches and hobby objects attach to the room.

   surface:
     'back'  — the back wall               (900 × 480)
     'left'  — back half of the left wall  (500 × 480; x=0 is mid-wall, x=500 the back corner)
     'right' — back half of the right wall (500 × 480; x=0 is the back corner, x=500 mid-wall)
       → x/y is the top-left corner of the image, y measured down from the ceiling.
     'floor' — on the floor. x = left/right from the centre (−450…450),
               z = depth (−500 at the back wall … 500 at the front)
       → x/z is the centre of the image's footprint.
     'desk'  — on the desk's slanted writing board. x = 0 at its left edge (up to
               DESK.w), y = 0 at its raised back edge, growing toward the front
               (up to DESK.d).
       → x/y is the top-left corner of the image, like on a wall.

   facing:
     'flat'   — glued to the surface. On a wall it hangs like a poster;
                on the floor it lies down like a rug (h runs front-to-back);
                on the desk it lies on the slanted board, top toward the back.
     'camera' — always turns to face you, Doom-style (only around the vertical
                axis, so it never tips over). Good for round things: torches,
                pots, statues. On a wall it stands out a little so it can turn
                without clipping into the stones; on the floor it stands up on
                its bottom edge and gets a soft shadow.

   thickness (optional, any of the above): gives the flat image a solid black
     body behind it, in the shape of its outline, like a thick cardboard
     cutout. In room pixels; try 8–24. A 'flat' thing grows out from its
     surface (the image moves out, the black fills back to the wall); a
     'camera' thing gets it behind the image, centred on where it stands.
------------------------------------------------------------------- */
export type Facing = "flat" | "camera";
export type Placement =
  | {
    surface: "back" | "left" | "right" | "desk";
    x: number;
    y: number;
    facing: Facing;
    thickness?: number;
  }
  | {
    surface: "floor";
    x: number;
    z: number;
    facing: Facing;
    thickness?: number;
  };

/* ------------------------------------------------------------------
   TORCHES — each is a 48×96 sprite that lights the room around it.
   Place them like anything else (see PLACEMENT above). A torch on the
   floor with facing 'camera' makes a standing brazier.
------------------------------------------------------------------- */
export const TORCHES: Placement[] = [
  { surface: "back", x: 75, y: 110, facing: "camera" },
  { surface: "back", x: 800, y: 110, facing: "camera" },
  { surface: "left", x: 360, y: 110, facing: "camera" },
  { surface: "left", x: -370, y: 110, facing: "camera" },
  { surface: "right", x: 860, y: 110, facing: "camera" },
];

/* ------------------------------------------------------------------
   PROPS — scenery you can't click: fireplaces, crates, banners, plants…
   Placement works exactly like HOBBIES (see PLACEMENT above);
   w/h is the size of ONE frame in room pixels (your PNG × 4 matches the room).

   Optional:
     frames / fps — animate from a sprite sheet (frames side by side, left to right)
     light        — the prop glows and lights the room around it
                    radius: how far the light reaches (a torch is 470)
                    color:  [r, g, b], roughly 0–1.5 each (default: warm firelight)
                    A lit prop is drawn at full brightness, like a flame.

   To stand something on the floor against a wall, set y = 480 - h.
------------------------------------------------------------------- */
export type Prop = Placement & {
  art: ArtKey;
  w: number;
  h: number;
  frames?: number;
  fps?: number;
  light?: { radius: number; color?: [number, number, number] };
};

export const PROPS: Prop[] = [
  {
    art: "fireplace",
    surface: "left", // front half of the left wall, near the camera
    facing: "flat",
    thickness: 64,
    x: -300,
    y: -100, // sits on the floor
    w: 256,
    h: 580,
    frames: 2, // ← set to the number of frames in FirePlace-sheet.png
    fps: 4,
    light: { radius: 620, color: [1.5, 0.75, 0.28] },
  },
  {
    art: "rug",
    surface: "floor",
    facing: "flat",
    thickness: 2,
    x: 0,
    z: 0,
    w: 720,
    h: 420,
  },
];

/* ------------------------------------------------------------------
   HOBBIES — one entry per clickable object in the room.
   Placement works as above; w/h is the size of ONE frame in room pixels.

   Animation (optional): GIFs don't animate in 3D, so use a sprite sheet —
   all frames side by side in one PNG, left to right, same size each.
     frames: how many frames are in the strip
     fps:    frames per second (default 6)
   yaw / pitch: where the camera turns (degrees) when this one is opened.
------------------------------------------------------------------- */
export type Hobby = Placement & {
  id: string;
  label: string;
  art: ArtKey;
  w: number;
  h: number;
  yaw: number;
  pitch: number;
  frames?: number;
  fps?: number;
  content: ReactNode;
  /** Hidden until the visitor collects this item. Leave it out to always show. */
  unlockedBy?: CollectibleId;
};

export const HOBBIES: Hobby[] = [
  {
    id: "resume",
    label: "Resume",
    art: "resume",
    surface: "desk",
    facing: "flat",
    x: 136,
    y: 12,
    w: 104,
    h: 132,
    yaw: 13,
    pitch: -5,
    content: (
      <>
        <p>Please take a look at my resume, a full-stack software engineer.</p>
        <p>
          <a href={CONTACT.resume} target="_blank" rel="noopener">
            Download my resume (PDF)
          </a>
        </p>
      </>
    ),
  },
  {
    id: "dragon-ball",
    unlockedBy: "fourStarDragonBall",
    label: "Dragon Ball",
    art: "scroll",
    surface: "right",
    facing: "flat",
    thickness: 14,
    x: 250,
    y: 64,
    w: 256,
    h: 190,
    yaw: 20,
    pitch: 2,
    content: (
      <>
        <p>
          One of my favorite things about Dragon Ball is how Akira Toriyama
          never let cool get in the way of silly. Vegeta can look like the
          most intimidating guy in the universe, but he's still wearing spandex with a widow's peak.
        </p>
      </>
    ),
  },
  {
    id: "hema",
    unlockedBy: "longSword",
    label: "HEMA · longsword",
    art: "rack",
    surface: "left",
    facing: "flat",
    thickness: 14,
    x: 50,
    y: 110,
    w: 256,
    h: 192,
    yaw: -20,
    pitch: 0,
    content: (
      <>
        <p>
          I've been training longsword since January 2026. It's a fun
          combination of history, physical problem-solving, and
          getting hit with a sword.
        </p>
      </>
    ),
  },
  {
    id: "leather",
    unlockedBy: "leather",
    label: "Leather craft",
    art: "bench",
    surface: "desk",
    facing: "flat",
    thickness: 8,
    x: 0,
    y: 12,
    w: 104,
    h: 132,
    yaw: 13,
    pitch: -5,
    content: (
      <>
        <p>
          I like making things that exist outside a screen. Leathercraft
          has a satisfying kind of finality: the problems are physical,
          mistakes are permanent, and eventually you have something
          tangible to show for your work.
        </p>
        <p>
          Making practical, everyday things that solve actual problems
          is a big part of what makes it rewarding.
        </p>
      </>
    ),
  },
  {
    id: "sandwich",
    unlockedBy: "pbjSandwich",
    label: "Peanut Butter & Jelly Sandwich",
    art: "sandwich",
    surface: "desk",
    facing: "camera",
    thickness: 8,
    x: 235,
    y: 12,
    w: 104,
    h: 132,
    yaw: 13,
    pitch: -5,
    content: (
      <>
        <p>
          I've been out of a software job for about 10–11 months.
          At roughly five PB&Js a week, that's somewhere around
          225–240 sandwiches.
        </p>
        <p>
          I've clearly developed a dependency. This is a plea for
          someone to help me eat like an actual adult again.
          Please hire me. Or bring vegetables.
        </p>
      </>
    ),
  },
  {
    id: "satchel",
    unlockedBy: "dogBiscuit",
    label: "Satchel",
    art: "dog",
    surface: "floor",
    facing: "camera", // stands on the floor and always faces you
    thickness: 14,
    x: -200,
    z: -220, // in front of the window, between the desk and the bench
    w: 320,
    h: 160, // your PNG's size × 4 (this is for a 32×16 sprite)
    yaw: -5,
    pitch: -10,
    frames: 2,
    fps: 0.5,
    content: <p>This is Satch. He's a good boy. Usually grumbling at me. Contributes very little financially.</p>,
  },
];