// app/about/World.tsx
"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { onRoomScroll } from "./roomScroll";

export type ParallaxLayer = {
  src: string;
  /** 0 = pinned to the screen (sky), 1 = moves with the level,
   *  between = distant scenery, >1 = foreground (faster than the level). */
  speed: number;
  /** Image height as a share of the world's height. Default "100%". */
  height?: string;
  /** Vertical anchor for shorter layers. Default "bottom". */
  align?: "top" | "center" | "bottom";
};

type WorldProps = {
  /** Back to front. Drawn behind the grids and the character. */
  background?: ParallaxLayer[];
  /** Drawn in front of the grids and the character. Keep these short and sparse. */
  foreground?: ParallaxLayer[];
  className?: string;
  children: ReactNode;
};

export default function World({ background = [], foreground = [], className = "", children }: WorldProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const room = el?.closest<HTMLElement>("[data-room]");
    if (!el || !room) return;

    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-speed]"));

    const update = () => {
      const roomBox = room.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      if (box.right < roomBox.left || box.left > roomBox.right) return; // offscreen

      // How far the world's left edge is from the room's left edge (negative once scrolled past)
      const x = box.left - roomBox.left;
      for (const layer of layers) {
        const speed = Number(layer.dataset.speed);
        // The world already moves at speed 1; shift each layer back by the difference.
        layer.style.backgroundPositionX = `${Math.round(-x * (1 - speed))}px`;
      }
    };

    update();
    const off = onRoomScroll(update);
    window.addEventListener("resize", update);
    return () => {
      off();
      window.removeEventListener("resize", update);
    };
  }, []);

  const renderLayer = (layer: ParallaxLayer, i: number, front: boolean) => (
    <div
      key={`${front ? "fg" : "bg"}-${i}`}
      data-speed={layer.speed}
      aria-hidden
      className={`pointer-events-none absolute inset-0 bg-repeat-x [image-rendering:pixelated] ${front ? "z-20" : ""}`}
      style={{
        backgroundImage: `url(${layer.src})`,
        backgroundSize: `auto ${layer.height ?? "100%"}`,
        backgroundPositionY: layer.align ?? "bottom",
      }}
    />
  );

  return (
    <div ref={ref} className={`relative flex h-full shrink-0 overflow-clip ${className}`}>
      {background.map((l, i) => renderLayer(l, i, false))}
      <div className="relative flex h-full">{children}</div>
      {foreground.map((l, i) => renderLayer(l, i, true))}
    </div>
  );
}

/** Black divider between worlds. Defaults to one "grid slot": a full screen on mobile, half on desktop. */
export function WorldGate({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`flex h-full w-[100cqw] shrink-0 items-center justify-center bg-black lg:w-[50cqw] ${className}`}>
      {children}
    </div>
  );
}