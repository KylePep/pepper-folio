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
  x = "30vw",
  width = 48,
  height = 64,
  floor = 32,
  stepUp = 48,
  gravity = 0.004,
}: CharacterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLDivElement>(null);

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

    const step = (now: number) => {
      const dt = Math.min(now - last, 50); // don't teleport after a background tab
      last = now;

      // ---------- find the ground under us ----------
      const { left, right } = el.getBoundingClientRect();
      let ground = window.innerHeight - floor;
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

      el.style.transform = `translate3d(0, ${feet - height}px, 0)`;

      // ---------- facing + state, from scroll direction ----------
      const scroll = room?.scrollLeft ?? 0;
      const dx = scroll - lastScroll;
      lastScroll = scroll;
      const moving = Math.abs(dx) > 1;
      if (moving) sprite.style.transform = dx < 0 ? "scaleX(-1)" : "";

      // States are exclusive: airborne wins over walking, so only one image shows.
      const airborne = feet < ground;
      el.toggleAttribute("data-airborne", airborne);
      el.toggleAttribute("data-walking", moving && !airborne);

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
      <div ref={spriteRef} className="relative size-full origin-bottom scale-300 [image-rendering:pixelated]">
        <img
          src="/character/idle.png"
          alt=""
          draggable={false}
          className="absolute inset-0 size-full group-data-[walking]:hidden group-data-[airborne]:hidden"
        />
        <img
          src="/character/run.gif"
          alt=""
          draggable={false}
          className="absolute inset-0 hidden size-full group-data-[walking]:block"
        />
        <img
          src="/character/fall.png"
          alt=""
          draggable={false}
          className="absolute inset-0 hidden size-full group-data-[airborne]:block"
        />
      </div>
    </div>
  );
}