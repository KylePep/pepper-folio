// app/about/Character.tsx
"use client";

import { useEffect, useRef } from "react";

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
  width = 48,
  height = 64,
  floor = 32,
  stepUp = 48,
  gravity = 0.004,
}: CharacterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLDivElement>(null);
  const WALK_START = 0.15; // px/ms (~2.5px per frame at 60Hz) to start walking
  const WALK_STOP = 0.05;  // px/ms to be considered stopped
  const STOP_DELAY = 120;  // ms to keep walking after slowing down
  const SMOOTHING = 80;    // ms; higher = steadier but laggier

  useEffect(() => {
    const el = ref.current;
    const sprite = spriteRef.current;
    if (!el || !sprite) return;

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

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [floor, stepUp, gravity, height]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="group pointer-events-none fixed top-0 z-10"
      style={{ left: x, width, height, marginLeft: -width / 2 }}
    >
      {/* All three images stay loaded and stacked; CSS shows the one matching the state,
          so there's no flicker or load delay when it changes. */}
      <div ref={spriteRef} className="relative size-full origin-bottom scale-250 [image-rendering:pixelated]">
        <img
          src="/adventure/character/Idle.png"
          alt=""
          draggable={false}
          className="absolute inset-0 size-full group-data-[walking]:hidden group-data-[airborne]:hidden"
        />
        <img
          src="/adventure/character/Run.gif"
          alt=""
          draggable={false}
          className="absolute inset-0 hidden size-full group-data-[walking]:block"
        />
        <img
          src="/adventure/character/Fall.png"
          alt=""
          draggable={false}
          className="absolute inset-0 hidden size-full group-data-[airborne]:block"
        />
      </div>
    </div>
  );
}