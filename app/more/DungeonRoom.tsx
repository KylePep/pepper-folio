"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import s from "./Dungeon.module.css";
import { ART, HOBBIES, WINDOW, type ArtKey, type Hobby } from "./Hobbies";
import { makePlaceholderArt } from "./placeholderArt";

/* World constants — keep in sync with dungeon.module.css */
const STAGE_H = 540;
const P = 600; // --P
const W = 900,
  H = 480,
  D = 1000;
const MIN_ASPECT = 0.5; // narrowest stage (tall phones)
const MAX_ASPECT = 16 / 9; // widest stage (desktop); wider screens letterbox
const EDGE = 40; // how far (degrees) the view's centre can swing, plus half the view's width
const SWAY = 2; // px of sideways camera drift per degree of yaw — gives the window parallax
const MAX_SWAY = 54; // more drift than this lets the near walls glitch on narrow screens

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const px = (n: number) => `${n}px`;
const popId = (h: Hobby) => `hobby-${h.id}`;

// Real PNGs go straight into the server-rendered HTML, so they never flash in.
const artVars = vars(
  Object.fromEntries(
    Object.entries(ART)
      .filter(([, path]) => path)
      .map(([k, path]) => [`--art-${k}`, `url(${path})`]),
  ),
);

/* ---------- Tiles ----------
   Every surface is cut into narrow tiles: Chrome can stop drawing parts of a single
   big 3D plane at some sizes and angles. More tiles = safer but more layers to composite. */
const TILES = 24;
type Tile = { a: number; len: number };
const tiles = (total: number): Tile[] =>
  Array.from({ length: TILES }, (_, i) => ({
    a: (total * i) / TILES,
    len: total / TILES,
  }));
const tileVars = ({ a, len }: Tile, total: number) =>
  vars({
    "--a": px(a),
    "--len": px(len),
    "--off": px(a + len / 2 - total / 2),
  });

const BACK_W = W + 4; // 2px tucked behind each side wall hides the corner seams

/* ---------- Decals ----------
   Anything that sits on a surface. x/y are in that surface's own coordinates
   (see hobbies.tsx), w/h its size, lift how far it floats off the surface. */
type Surface = "back" | "left" | "right";
const place = (
  surface: Surface,
  x: number,
  y: number,
  w: number,
  h: number,
  lift = 1,
) => {
  const cy = y + h / 2 - H / 2;
  if (surface === "back")
    return `translate3d(${x + w / 2 - W / 2}px, ${cy}px, ${-D / 2 + lift}px)`;
  // left: x=0 is mid-wall, measured toward the back corner. right: x=0 is the back corner.
  const u = surface === "left" ? D / 2 + x + w / 2 : x + w / 2;
  const turn = surface === "left" ? 90 : -90;
  return `rotateY(${turn}deg) translateZ(${-W / 2 + lift}px) translateX(${u - D / 2}px) translateY(${cy}px)`;
};
const onFloor = (x: number, z: number) =>
  `translate3d(${x}px, ${H / 2 - 1}px, ${z}px) rotateX(90deg)`;
const decal = (w: number, h: number, t: string) =>
  vars({ "--w": px(w), "--h": px(h), "--t": t });

const TORCHES: { surface: Surface; x: number; y: number; glow: number }[] = [
  { surface: "back", x: 150, y: 150, glow: 260 },
  { surface: "back", x: 702, y: 150, glow: 260 },
  { surface: "left", x: 356, y: 110, glow: 240 },
  { surface: "right", x: 400, y: 110, glow: 150 },
];

const SKY = { w: 512, h: 384, cols: 4 }; // 128×96 art at 4x

export default function DungeonRoom() {
  const fitRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const aimRef = useRef<(h: Hobby) => void>(() => { });
  const maxYawRef = useRef(18);
  const [lite, setLite] = useState(false);

  // Remember lite mode per visitor
  useEffect(() => {
    try {
      setLite(localStorage.getItem("dungeon-lite") === "1");
    } catch { }
  }, []);
  const toggleLite = () =>
    setLite((on) => {
      try {
        localStorage.setItem("dungeon-lite", on ? "0" : "1");
      } catch { }
      return !on;
    });

  // Size the stage: always 540 world-px tall, as wide as the screen allows (within limits)
  useEffect(() => {
    const fit = fitRef.current!;
    const wrap = wrapRef.current!;
    const stage = stageRef.current!;
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      if (!w || !h) return;
      const aspect = Math.min(MAX_ASPECT, Math.max(MIN_ASPECT, w / h));
      const wrapH = Math.min(h, w / aspect);
      wrap.style.width = px(wrapH * aspect);
      wrap.style.height = px(wrapH);
      const stageW = Math.round(STAGE_H * aspect);
      stage.style.width = px(stageW);
      stage.style.zoom = String(wrapH / STAGE_H);
      // narrower view → let the camera turn further so the same room is reachable
      const halfFov = (Math.atan(stageW / 2 / P) * 180) / Math.PI;
      maxYawRef.current = Math.min(30, Math.max(18, EDGE - halfFov));
    });
    ro.observe(fit);
    return () => ro.disconnect();
  }, []);

  // Fill any ART slot that has no PNG yet with placeholder pixel art
  useEffect(() => {
    const missing = (Object.keys(ART) as ArtKey[]).filter((k) => !ART[k]);
    if (!missing.length) return;
    const art = makePlaceholderArt(missing);
    for (const k of missing)
      stageRef.current!.style.setProperty(`--art-${k}`, `url(${art[k]})`);
  }, []);

  // Camera + pausing
  useEffect(() => {
    const room = roomRef.current!;
    const stage = stageRef.current!;
    const wrap = wrapRef.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const MAX_PITCH = 6;
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    let ty = 0,
      tp = 0,
      y = 0,
      p = 0;
    let locked = false,
      running = false;
    let last: { x: number; y: number } | null = null;
    let frame = 0;

    const tick = () => {
      const k = still.matches ? 1 : 0.08;
      y += (ty - y) * k;
      p += (tp - p) * k;
      room.style.setProperty("--yaw", `${y.toFixed(3)}deg`);
      room.style.setProperty("--pitch", `${p.toFixed(3)}deg`);
      room.style.setProperty(
        "--sway",
        px(Math.max(-MAX_SWAY, Math.min(MAX_SWAY, -y * SWAY))),
      );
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
      ty = h.yaw;
      tp = h.pitch;
      kick();
    };

    const onMove = (e: PointerEvent) => {
      if (locked || still.matches) return;
      const max = maxYawRef.current;
      if (e.pointerType === "mouse") {
        const r = stage.getBoundingClientRect();
        ty = clamp(((e.clientX - r.left) / r.width) * 2 - 1, 1) * max;
        tp = -clamp(((e.clientY - r.top) / r.height) * 2 - 1, 1) * MAX_PITCH;
        kick();
      } else if (e.buttons && last) {
        // a drag across the whole view sweeps the whole pan range
        const r = wrap.getBoundingClientRect();
        ty = clamp(ty - ((e.clientX - last.x) / r.width) * max * 2, max);
        tp = clamp(
          tp + ((e.clientY - last.y) / r.height) * MAX_PITCH * 2,
          MAX_PITCH,
        );
        kick();
      }
      last = { x: e.clientX, y: e.clientY };
    };
    const onDown = (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY };
    };
    const onUp = () => {
      last = null;
    };

    // Pause torch animations whenever nobody can see them
    let onScreen = true,
      panelOpen = false;
    const syncPause = () => {
      const paused = !onScreen || document.hidden || panelOpen;
      if (paused) stage.dataset.paused = "";
      else delete stage.dataset.paused;
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      syncPause();
    });
    io.observe(wrap);
    document.addEventListener("visibilitychange", syncPause);

    const toggles = HOBBIES.map((h) => {
      const el = document.getElementById(popId(h))!;
      const fn = (e: Event) => {
        panelOpen = locked = (e as ToggleEvent).newState === "open";
        if (panelOpen) aimRef.current(h);
        syncPause();
      };
      el.addEventListener("toggle", fn);
      return () => el.removeEventListener("toggle", fn);
    });

    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp);
    stage.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      document.removeEventListener("visibilitychange", syncPause);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      stage.removeEventListener("pointerdown", onDown);
      toggles.forEach((off) => off());
    };
  }, []);

  const item = (h: Hobby) => {
    const t =
      h.surface === "floor"
        ? `translate3d(${h.x}px, ${H / 2 - h.h / 2}px, ${h.z}px) rotateY(calc(var(--yaw) * -1))` // billboard
        : place(h.surface, h.x, h.y, h.w, h.h, 1.5);
    return (
      <button
        key={h.id}
        className={`${s.decal} ${s.item}`}
        popoverTarget={popId(h)}
        aria-label={h.label}
        onFocus={() => aimRef.current(h)}
        style={{
          ...decal(h.w, h.h, t),
          ...vars({ "--tex": `var(--art-${h.art})` }),
        }}
      >
        <span className={s.tag}>{h.label}</span>
      </button>
    );
  };

  // Window geometry, in room coordinates (origin = room centre)
  const win = WINDOW && {
    ...WINDOW,
    cx: WINDOW.x + WINDOW.w / 2 - W / 2,
    cy: WINDOW.y + WINDOW.h / 2 - H / 2,
    hx: WINDOW.x + 2, // in back-tile coordinates (the wall starts 2px left of the room)
  };

  return (
    <div ref={fitRef} className={s.fit}>
      <div ref={wrapRef} className={s.wrap}>
        <div
          ref={stageRef}
          className={s.stage}
          style={artVars}
          data-lite={lite ? "" : undefined}
        >
          <div ref={roomRef} className={s.room}>
            {/* view out of the window, hung behind the back wall */}
            {win &&
              Array.from({ length: SKY.cols }, (_, i) => {
                const cw = SKY.w / SKY.cols;
                return (
                  <div
                    key={`sky${i}`}
                    className={`${s.decal} ${s.sky}`}
                    style={{
                      ...decal(
                        cw,
                        SKY.h,
                        `translate3d(${win.cx - SKY.w / 2 + cw * (i + 0.5)}px, ${win.cy}px, ${-D / 2 - win.depth}px)`,
                      ),
                      backgroundSize: `${SKY.w}px ${SKY.h}px`,
                      backgroundPosition: `${-cw * i}px 0`,
                    }}
                  />
                );
              })}

            {tiles(D).map((t) => (
              <div
                key={`c${t.a}`}
                className={`${s.face} ${s.flat} ${s.ceil}`}
                style={tileVars(t, D)}
              />
            ))}
            {tiles(D).map((t) => (
              <div
                key={`f${t.a}`}
                className={`${s.face} ${s.flat} ${s.floor}`}
                style={tileVars(t, D)}
              />
            ))}
            {tiles(D).map((t) => (
              <div
                key={`l${t.a}`}
                className={`${s.face} ${s.side} ${s.left}`}
                style={tileVars(t, D)}
              />
            ))}
            {tiles(D).map((t) => (
              <div
                key={`r${t.a}`}
                className={`${s.face} ${s.side} ${s.right}`}
                style={tileVars(t, D)}
              />
            ))}
            {tiles(BACK_W).map((t) => {
              const holed = win && t.a < win.hx + win.w && t.a + t.len > win.hx;
              return (
                <div
                  key={`b${t.a}`}
                  className={`${s.face} ${s.back} ${holed ? s.holed : ""}`}
                  style={{
                    ...tileVars(t, BACK_W),
                    ...(holed && win
                      ? vars({
                        "--hx": px(win.hx - t.a),
                        "--hy": px(win.y),
                        "--hw": px(win.w),
                        "--hh": px(win.h),
                      })
                      : {}),
                  }}
                />
              );
            })}

            {win && (
              <>
                <div
                  className={`${s.decal} ${s.frame}`}
                  style={decal(
                    win.w + 32,
                    win.h + 32,
                    place(
                      "back",
                      win.x - 16,
                      win.y - 16,
                      win.w + 32,
                      win.h + 32,
                    ),
                  )}
                />
                <div
                  className={`${s.decal} ${s.moon}`}
                  style={decal(win.w * 1.8, 320, onFloor(win.cx, -D / 2 + 190))}
                />
              </>
            )}

            {TORCHES.map((t, i) => (
              <Fragment key={`torch${i}`}>
                <div
                  className={`${s.decal} ${s.glow}`}
                  style={decal(
                    t.glow,
                    t.glow,
                    place(
                      t.surface,
                      t.x + 24 - t.glow / 2,
                      t.y + 40 - t.glow / 2,
                      t.glow,
                      t.glow,
                      0.5,
                    ),
                  )}
                />
                <div
                  className={`${s.decal} ${s.torch}`}
                  style={decal(48, 96, place(t.surface, t.x, t.y, 48, 96))}
                />
              </Fragment>
            ))}

            {HOBBIES.map((h) =>
              h.surface === "floor" ? (
                <div
                  key={`shadow-${h.id}`}
                  className={`${s.decal} ${s.shadow}`}
                  style={decal(270, 64, onFloor(h.x, h.z))}
                />
              ) : null,
            )}
            {HOBBIES.map(item)}
          </div>

          <div className={s.vignette} />

          {/* <nav className={s.hud} aria-label="Hobbies">
            <span className={s.hudTitle}>Expansion pack</span>
            {HOBBIES.map((h) => (
              <button key={h.id} popoverTarget={popId(h)}>
                {h.label.split(" · ")[0]}
              </button>
            ))}
            <button
              className={s.fx}
              aria-pressed={lite}
              onClick={toggleLite}
              title="Lite mode: fewer effects, easier on slow devices"
            >
              Lite
            </button>
            <span className={s.hint}>
              <span className={s.mouse}>Move to look · click what glows</span>
              <span className={s.touch}>Drag to look · tap what glows</span>
            </span>
          </nav> */}
        </div>

        {HOBBIES.map((h) => (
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
