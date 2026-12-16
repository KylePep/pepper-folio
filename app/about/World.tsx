// app/about/World.tsx
"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { onRoomScroll } from "./roomScroll";

export type ParallaxLayer = {
  src: string;
  /** 0 = pinned to the screen (sky), 1 = moves with the level,
   *  between = distant scenery, >1 = foreground (faster than the level). */
  speed: number;

  /** "x" tiles sideways forever (default). "none" draws the image once: use for suns, moons, landmarks. */
  repeat?: "x" | "none";

  /** Image height as a share of the world's height. Default "100%". Ignored if `size` is set. */
  height?: string;
  /** Full CSS background-size, overrides `height`. e.g. "auto 30%", "12rem auto", "100cqw auto". */
  size?: string;

  /** Horizontal start position, added on top of the parallax offset. Default "0px".
   *  Use cqw to place it relative to the screen: "70cqw" = 70% across the screen
   *  when this world's left edge is at the screen's left edge. */
  x?: string;
  /** Vertical position: "top" | "center" | "bottom" or any CSS length/percent. Default "bottom". */
  align?: "top" | "center" | "bottom" | (string & {});

  /** 0–1. Default 1. */
  opacity?: number;
  /** Extra classes for the layer, e.g. "brightness-75 blur-[1px] mix-blend-screen". */
  className?: string;
  /** Escape hatch for anything else (filter, mixBlendMode, backgroundColor...). */
  style?: CSSProperties;
};

type WorldProps = {
  /** Back to front. Drawn behind the grids and the character. */
  background?: ParallaxLayer[];
  /** Drawn in front of the grids and the character. Keep these short and sparse. */
  foreground?: ParallaxLayer[];
  /** Classes for the world itself, e.g. a fallback sky color: "bg-sky-900". */
  className?: string;
  children: ReactNode;
};

// ScrollTimeline isn't in every TypeScript DOM lib yet.
type ScrollTimelineCtor = new (options: { source: Element; axis: "x" | "y" | "block" | "inline" }) => AnimationTimeline;

export default function World({ background = [], foreground = [], className = "", children }: WorldProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const room = el?.closest<HTMLElement>("[data-room]");
    if (!el || !room) return;

    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-speed]")).map((node) => ({
      node,
      speed: Number(node.dataset.speed),
      x: node.dataset.x || "0px",
    }));

    const ScrollTimeline = (window as unknown as { ScrollTimeline?: ScrollTimelineCtor }).ScrollTimeline;
    // Touch devices scroll natively (off the main thread), so a scroll-linked animation
    // keeps the layers in step. On desktop, HorizontalRoom drives the scroll from JS
    // (wheel easing, drag, momentum), and the JS path below stays in sync with that instead.
    const touchFirst = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

    /* ---------- Touch path: the browser moves the layers in step with the scroll ----------
       Each layer is a transform animation tied to the room's scroll position, so it
       runs on the compositor in the same frame as the scroll itself, with no JS per frame.
       JS only measures and rebuilds when sizes change. */
    if (ScrollTimeline && touchFirst) {
      const timeline = new ScrollTimeline({ source: room, axis: "x" });
      let animations: Animation[] = [];

      const build = () => {
        animations.forEach((a) => a.cancel());
        animations = [];

        const roomW = room.clientWidth;
        const worldW = el.offsetWidth;
        const maxScroll = Math.max(0, room.scrollWidth - room.clientWidth);
        // The world's left edge measured from the very start of the scrollable content
        const start = el.getBoundingClientRect().left - room.getBoundingClientRect().left + room.scrollLeft;

        for (const { node, speed, x } of layers) {
          const k = 1 - speed;
          // While this world is on screen, the layer shifts somewhere in [lo, hi].
          // Make the layer wide enough to cover the world at every point in that range.
          const lo = Math.min(-k * roomW, k * worldW);
          const hi = Math.max(-k * roomW, k * worldW);
          node.style.left = `${-hi}px`;
          node.style.right = "auto";
          node.style.width = `${worldW + hi - lo}px`;
          node.style.backgroundPositionX = `calc(${hi}px + ${x})`;

          animations.push(
            node.animate(
              [
                { transform: `translate3d(${-start * k}px, 0, 0)` },
                { transform: `translate3d(${(maxScroll - start) * k}px, 0, 0)` },
              ],
              { timeline, fill: "both" },
            ),
          );
        }
      };

      build();
      const ro = new ResizeObserver(build);
      ro.observe(room);
      if (el.parentElement) ro.observe(el.parentElement); // total level width changes maxScroll
      return () => {
        ro.disconnect();
        animations.forEach((a) => a.cancel());
      };
    }

    /* ---------- Desktop path (and browsers without scroll-driven animations) ----------
       Runs synchronously right after HorizontalRoom sets scrollLeft, in the same frame. */
    const update = () => {
      const roomBox = room.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      if (box.right < roomBox.left || box.left > roomBox.right) return; // offscreen

      const offset = box.left - roomBox.left;
      for (const { node, speed, x } of layers) {
        const shift = Math.round(-offset * (1 - speed));
        node.style.backgroundPositionX = `calc(${shift}px + ${x})`;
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
      data-x={layer.x}
      aria-hidden
      className={`pointer-events-none absolute inset-0 [image-rendering:pixelated] ${front ? "z-20" : ""} ${layer.className ?? ""}`}
      style={{
        backgroundImage: `url(${layer.src})`,
        backgroundRepeat: layer.repeat === "none" ? "no-repeat" : "repeat-x",
        backgroundSize: layer.size ?? `auto ${layer.height ?? "100%"}`,
        backgroundPositionX: layer.x ?? "0px", // first paint, before the effect runs
        backgroundPositionY: layer.align ?? "bottom",
        opacity: layer.opacity,
        ...layer.style,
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