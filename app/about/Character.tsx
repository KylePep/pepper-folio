// app/about/Character.tsx
"use client";

import { useEffect, useRef } from "react";

const SPRITES = "/adventure/character";
const IDLE_BREAK_SRC = `${SPRITES}/beard-idle-break.gif`;
const IDLE_BREAK_AFTER = 10_000;     // ms with no interaction before the idle break plays
const IDLE_BREAK_MS = 28 * 100;      // the idle break gif: 28 frames at 100ms each

type CharacterProps = {
  /** Where the character stands on screen, horizontally (any CSS length). */
  x?: string;
  width?: number;
  height?: number;
  /** Distance of the "ground" from the bottom of the viewport, in px. */
  floor?: number;
  /** Highest ledge (px) the character will climb onto. Taller things are walked behind.
   *  Use Infinity to always climb onto whatever is overhead. */
  stepUp?: number;
  /** Fall acceleration in px per ms². */
  gravity?: number;
};

export default function Character({
  x = "20vw",
  width = 64,
  height = 64,
  floor = 32,
  stepUp = 48,
  gravity = 0.004,
}: CharacterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLDivElement>(null);
  const breakRef = useRef<HTMLImageElement>(null);
  const WALK_START = 0.15; // px/ms (~2.5px per frame at 60Hz) to start walking
  const WALK_STOP = 0.05;  // px/ms to be considered stopped
  const STOP_DELAY = 120;  // ms to keep walking after slowing down
  const SMOOTHING = 80;    // ms; higher = steadier but laggier

  useEffect(() => {
    const el = ref.current;
    const sprite = spriteRef.current;
    const breakImg = breakRef.current;
    if (!el || !sprite || !breakImg) return;

    const room = document.querySelector<HTMLElement>("[data-room]");
    let feet = NaN; // y of the character's feet, in viewport px
    let vy = 0;     // fall speed, px per ms
    let lastScroll = room?.scrollLeft ?? 0;
    let last = performance.now();
    let raf = 0;
    let appliedY = 0; // the translateY we last set
    let speed = 0;       // smoothed scroll speed, px/ms (signed)
    let walking = false;
    let lastMoveAt = 0;

    // ---------- idle break ----------
    // A gif keeps running on its own clock even while hidden, so to start it from
    // frame 0 every time we point the <img> at a fresh blob URL of the same bytes.
    let breakBlob: Blob | null = null;
    let breakUrl = "";
    let breakState: "off" | "loading" | "playing" = "off";
    let breakEndsAt = 0;
    let lastActiveAt = performance.now();

    const abort = new AbortController();
    fetch(IDLE_BREAK_SRC, { signal: abort.signal })
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => { breakBlob = b; })
      .catch(() => {}); // no blob: the idle break just never plays

    const endBreak = (now: number) => {
      lastActiveAt = now;
      if (breakState === "off") return;
      breakState = "off";
      el.removeAttribute("data-idle-break");
      breakImg.removeAttribute("src");
      URL.revokeObjectURL(breakUrl);
      breakUrl = "";
    };

    const startBreak = () => {
      if (!breakBlob) return;
      breakState = "loading";
      breakUrl = URL.createObjectURL(breakBlob);
      breakImg.src = breakUrl;
      // Keep showing the regular idle until the first frame is ready, so it never blinks out.
      breakImg.decode().then(
        () => {
          if (breakState !== "loading") return;
          breakState = "playing";
          breakEndsAt = performance.now() + IDLE_BREAK_MS;
          el.setAttribute("data-idle-break", "");
        },
        () => endBreak(performance.now()),
      );
    };

    const onInteract = () => endBreak(performance.now());
    const interactions = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"] as const;
    for (const type of interactions) window.addEventListener(type, onInteract, { passive: true });

    const root = document.documentElement;
    root.style.setProperty("--char-x", x);
    let lastHead = NaN;

    const step = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;

      const rect = el.getBoundingClientRect();
      const { left, right } = rect;
      const headOffset = sprite.getBoundingClientRect().top - rect.top; // the visible head, including the scale-250

      // Where top:0 actually sits on screen. A transformed ancestor (ScreenShake)
      // makes `fixed` relative to that ancestor, which now starts below the header.
      const originTop = rect.top - appliedY;
      const roomBottom = room?.getBoundingClientRect().bottom ?? window.innerHeight;

      let ground = roomBottom - floor;
      if (Number.isNaN(feet)) feet = ground;

      for (const p of document.querySelectorAll<HTMLElement>("[data-platform]")) {
        const b = p.getBoundingClientRect();
        if (b.right <= left || b.left >= right) continue; // not under us
        if (b.top < feet - stepUp) continue;               // too tall: pass behind it
        ground = Math.min(ground, b.top);
      }

      // ---------- climb or fall ----------
      if (feet > ground) {
        // ground is above our feet: step up (eased, so it reads as a hop, not a snap)
        feet += (ground - feet) * Math.min(1, dt / 40);
        if (feet - ground < 0.5) feet = ground;
        vy = 0;
      } else if (feet < ground) {
        vy += gravity * dt;
        feet = Math.min(ground, feet + vy * dt);
        if (feet === ground) vy = 0;
      }

      appliedY = feet - height - originTop;
      el.style.transform = `translate3d(0, ${appliedY}px, 0)`;

      // Tell speech bubbles where the head is (same coordinate space as this element)
      const head = Math.round(appliedY + headOffset);
      if (head !== lastHead) {
        root.style.setProperty("--char-head", `${head}px`);
        lastHead = head;
      }

      // ---------- facing + state, from smoothed scroll speed ----------
      const scroll = room?.scrollLeft ?? 0;
      const v = dt > 0 ? (scroll - lastScroll) / dt : 0;
      lastScroll = scroll;
      speed += (v - speed) * Math.min(1, dt / SMOOTHING);

      const abs = Math.abs(speed);
      if (abs > WALK_START || (walking && abs > WALK_STOP)) {
        walking = true;
        lastMoveAt = now;
      } else if (walking && now - lastMoveAt > STOP_DELAY) {
        walking = false;
      }

      // Only turn around on a clear, intentional move, not drag jitter
      if (abs > WALK_START) sprite.style.transform = speed < 0 ? "scaleX(-1)" : "";

      const airborne = ground - feet > 4;
      el.toggleAttribute("data-airborne", airborne);
      el.toggleAttribute("data-walking", walking && !airborne);

      if (walking || airborne) endBreak(now);
      else if (breakState === "playing" && now >= breakEndsAt) endBreak(now);
      else if (breakState === "off" && now - lastActiveAt >= IDLE_BREAK_AFTER) startBreak();

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      abort.abort();
      for (const type of interactions) window.removeEventListener(type, onInteract);
      if (breakUrl) URL.revokeObjectURL(breakUrl);
    };
  }, [floor, stepUp, gravity, height]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="group pointer-events-none fixed top-0 z-10"
      style={{ left: x, width, height, marginLeft: -width / 2 }}
    >
      {/* The images stay loaded and stacked; CSS shows the one matching the state,
          so there's no flicker or load delay when it changes. The idle break's src is
          set from the effect each time it plays. */}
      <div ref={spriteRef} className="relative size-full origin-bottom scale-250 [image-rendering:pixelated]">
        <img
          src={`${SPRITES}/beard-idle.gif`}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full group-data-[walking]:hidden group-data-[airborne]:hidden group-data-[idle-break]:hidden"
        />
        <img
          ref={breakRef}
          alt=""
          draggable={false}
          className="absolute inset-0 hidden size-full group-data-[idle-break]:block"
        />
        <img
          src={`${SPRITES}/beard-run.gif`}
          alt=""
          draggable={false}
          className="absolute inset-0 hidden size-full group-data-[walking]:block"
        />
        <img
          src={`${SPRITES}/beard-fall.png`}
          alt=""
          draggable={false}
          className="absolute inset-0 hidden size-full group-data-[airborne]:block"
        />
      </div>
    </div>
  );
}