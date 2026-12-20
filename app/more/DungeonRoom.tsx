"use client";

import { useEffect, useRef, useState } from "react";
import s from "./dungeon.module.css";
import { type Hobby } from "./hobbies";
import type { Dungeon } from "./scene";
import { useUnlockedHobbies } from "./useUnlockedHobbies";
import { useCollectibles } from "@/components/collectibles/CollectiblesContext";

const MIN_ASPECT = 0.5; // narrowest view (tall phones)
const MAX_ASPECT = 16 / 9; // widest view; wider screens letterbox
const EDGE = 40; // how far (degrees) the view's centre can swing, plus half the view's width
const MAX_PITCH = 6;
const SWAY = 2; // px of sideways camera drift per degree of yaw (window parallax)
const MAX_SWAY = 54;

const popId = (h: Hobby) => `hobby-${h.id}`;
const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));

export default function DungeonRoom() {
  const fitRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tagRef = useRef<HTMLSpanElement>(null);
  const dungeonRef = useRef<Dungeon | null>(null);
  const aimRef = useRef<(h: Hobby) => void>(() => { });
  const [failed, setFailed] = useState(false);
  const [hint, setHint] = useState(true);
  const { loaded } = useCollectibles();
  const hobbies = useUnlockedHobbies();

  useEffect(() => {
    if (!loaded) return;
    const fit = fitRef.current!;
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const tag = tagRef.current!;
    let dungeon: Dungeon | null = null;
    let disposed = false;
    const cleanups: (() => void)[] = [];

    // three.js is loaded only in the browser, after the page has drawn
    import("./scene")
      .then(({ createDungeon }) => {
        if (disposed) return;
        try {
          dungeon = createDungeon(canvas, hobbies);
        } catch {
          setFailed(true); // no WebGL: the status bar still opens every panel
          return;
        }
        dungeonRef.current = dungeon;
        // low-memory devices get the lighter render (lower resolution, no flicker)
        const mem = (navigator as Navigator & { deviceMemory?: number })
          .deviceMemory;
        if (mem !== undefined && mem <= 2) dungeon.setLite(true);
        start(dungeon);
      })
      .catch(() => setFailed(true));

    function start(d: Dungeon) {
      const still = matchMedia("(prefers-reduced-motion: reduce)");
      let maxYaw = 18;
      let ty = 0,
        tp = 0,
        y = 0,
        p = 0;
      let locked = false,
        running = false,
        frame = 0;

      /* size: as wide as the screen allows, within limits */
      const ro = new ResizeObserver(([entry]) => {
        const { width: w, height: h } = entry.contentRect;
        if (!w || !h) return;
        const aspect = Math.min(MAX_ASPECT, Math.max(MIN_ASPECT, w / h));
        const wrapH = Math.min(h, w / aspect);
        const wrapW = wrapH * aspect;
        wrap.style.width = `${wrapW}px`;
        wrap.style.height = `${wrapH}px`;
        d.resize(wrapW, wrapH);
        maxYaw = Math.min(30, Math.max(18, EDGE - d.halfHFov()));
        ty = clamp(ty, maxYaw);
        kick();
      });
      ro.observe(fit);

      /* camera easing */
      const tick = () => {
        const k = still.matches ? 1 : 0.08;
        y += (ty - y) * k;
        p += (tp - p) * k;
        d.setView(y, p, clamp(y * SWAY, MAX_SWAY));
        if (hoverId) placeTag(hoverId);
        if (Math.abs(ty - y) > 0.01 || Math.abs(tp - p) > 0.01)
          frame = requestAnimationFrame(tick);
        else running = false;
      };
      const kick = () => {
        if (!running) {
          running = true;
          frame = requestAnimationFrame(tick);
        }
      };
      aimRef.current = (h) => {
        ty = clamp(h.yaw, maxYaw);
        tp = h.pitch;
        kick();
      };

      /* hover label */
      let hoverId: string | null = null;
      const placeTag = (id: string) => {
        const pt = d.labelPoint(id);
        if (!pt) return;
        tag.style.left = `${pt.x * 100}%`;
        tag.style.top = `${pt.y * 100}%`;
      };
      const setHover = (id: string | null) => {
        if (id === hoverId) return;
        hoverId = id;
        d.setHover(id);
        canvas.style.cursor = id ? "pointer" : "";
        const h = hobbies.find((q) => q.id === id);
        tag.textContent = h?.label ?? "";
        tag.hidden = !h;
        if (id) placeTag(id);
      };
      const rel = (e: { clientX: number; clientY: number }) => {
        const r = canvas.getBoundingClientRect();
        return [
          (e.clientX - r.left) / r.width,
          (e.clientY - r.top) / r.height,
        ] as const;
      };

      /* pointer: mouse position pans, touch drags pan, click/tap opens */
      let last: { x: number; y: number } | null = null;
      let downAt: { x: number; y: number } | null = null;
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "mouse") {
          if (e.target === canvas) setHover(d.pick(...rel(e)));
          else setHover(null);
        }
        if (locked || still.matches) return;
        if (e.pointerType === "mouse") {
          if (e.target === canvas) hideHint();
          const r = wrap.getBoundingClientRect();
          ty = clamp(((e.clientX - r.left) / r.width) * 2 - 1, 1) * maxYaw;
          tp = -clamp(((e.clientY - r.top) / r.height) * 2 - 1, 1) * MAX_PITCH;
          kick();
        } else if (e.buttons && last) {
          const r = wrap.getBoundingClientRect();
          ty = clamp(
            ty - ((e.clientX - last.x) / r.width) * maxYaw * 2,
            maxYaw,
          );
          tp = clamp(
            tp + ((e.clientY - last.y) / r.height) * MAX_PITCH * 2,
            MAX_PITCH,
          );
          kick();
        }
        last = { x: e.clientX, y: e.clientY };
      };
      const hideHint = () => setHint(false);
      const onDown = (e: PointerEvent) => {
        hideHint();
        last = downAt = { x: e.clientX, y: e.clientY };
      };
      const onUp = () => {
        last = null;
      };
      const onClick = (e: MouseEvent) => {
        // ignore the click that ends a drag
        if (
          downAt &&
          Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 10
        )
          return;
        const id = d.pick(...rel(e));
        if (id) document.getElementById(`hobby-${id}`)?.showPopover();
      };
      addEventListener("pointermove", onMove);
      addEventListener("pointerup", onUp);
      addEventListener("pointercancel", onUp);
      const onLeave = () => setHover(null);
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("click", onClick);
      canvas.addEventListener("pointerleave", onLeave);

      /* pause torch flicker when nobody can see it */
      let onScreen = true,
        panelOpen = false;
      const syncPause = () =>
        d.setAnimating(
          onScreen && !document.hidden && !panelOpen && !still.matches,
        );
      const io = new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        syncPause();
      });
      io.observe(wrap);
      document.addEventListener("visibilitychange", syncPause);
      syncPause();

      const toggles = hobbies.map((h) => {
        const el = document.getElementById(popId(h))!;
        const fn = (e: Event) => {
          panelOpen = locked = (e as ToggleEvent).newState === "open";
          if (panelOpen) {
            aimRef.current(h);
            setHover(null);
          }
          syncPause();
        };
        el.addEventListener("toggle", fn);
        return () => el.removeEventListener("toggle", fn);
      });

      cleanups.push(() => {
        cancelAnimationFrame(frame);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", syncPause);
        removeEventListener("pointermove", onMove);
        removeEventListener("pointerup", onUp);
        removeEventListener("pointercancel", onUp);
        toggles.forEach((off) => off());
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("click", onClick);
        canvas.removeEventListener("pointerleave", onLeave);
      });
    }

    return () => {
      disposed = true;
      cleanups.forEach((f) => f());
      dungeon?.dispose();
      dungeonRef.current = null;
      aimRef.current = () => { };
      tag.hidden = true;
    };
  }, [loaded, hobbies]);

  return (
    <div ref={fitRef} className={s.fit}>
      <div ref={wrapRef} className={s.wrap}>
        <canvas
          key={hobbies.map((h) => h.id).join()}
          ref={canvasRef}
          className={s.canvas}
          role="img"
          aria-label="A torch-lit pixel-art dungeon room with a barred window. Press Tab for a list of the objects in it."
        />
        <span ref={tagRef} className={s.tag} hidden />
        {failed && (
          <p className={s.fallback}>
            The 3D room couldn’t start on this device. The buttons below still
            open everything.
          </p>
        )}

        <div className={s.vignette} />
        <p
          className={s.hint}
          data-hidden={hint ? undefined : ""}
          aria-hidden="true"
        >
          <span className={s.mouse}>Look around · click an object</span>
          <span className={s.touch}>Drag to look · tap an object</span>
        </p>

        {/* Hidden until focused: the keyboard / screen-reader way to every hobby */}
        <nav className={s.skip} aria-label="Hobbies">
          {hobbies.map((h) => (
            <button
              key={h.id}
              popoverTarget={popId(h)}
              onFocus={() => aimRef.current(h)}
            >
              {h.label}
            </button>
          ))}
        </nav>

        {hobbies.map((h) => (
          <section
            key={h.id}
            id={popId(h)}
            popover="auto"
            className={s.panel}
            aria-labelledby={`${popId(h)}-title`}
          >
            <button
              className={s.close}
              popoverTarget={popId(h)}
              popoverTargetAction="hide"
            >
              Close
            </button>
            <h2 id={`${popId(h)}-title`}>{h.label}</h2>
            {h.content}
          </section>
        ))}
      </div>
    </div>
  );
}