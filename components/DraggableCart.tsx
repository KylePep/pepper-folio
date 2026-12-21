"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import NavCart from "./NavCart";
import type { NavLink } from "./navTypes";
import { handOffCart } from "./cartHandoff";

type Mode = "idle" | "drag" | "return" | "slot" | "insert" | "done";
type MovingMode = Exclude<Mode, "idle" | "done">;

// Spring presets: k = stiffness, c = damping (both per second)
const SPRINGS: Record<MovingMode, { k: number; c: number }> = {
  drag: { k: 900, c: 55 }, // stiff: hugs the pointer but still feels heavy
  return: { k: 160, c: 10 }, // soft + underdamped: overshoots and wobbles home
  slot: { k: 500, c: 45 }, // glide to the spot just above its seat
  insert: { k: 700, c: 50 }, // push down into the seat
};

// The springs are simulated in fixed small steps so a slow frame can't make them unstable
const SIM_STEP = 1 / 240;
const MAX_FRAME = 1 / 20; // a stalled frame counts as at most this much time

const DRAG_THRESHOLD = 5; // px of movement before a press counts as a drag rather than a click
const TETHER = 0.1; // 0 = cart sits exactly under the pointer; higher = home pulls harder while dragging
const DROP_PADDING = 40; // px of slack around the console's box for the drop
const HOVER_RATIO = 0.6; // how far above its seat (in cart heights) it lines up before pushing in
const MAX_TILT = 12; // degrees of swing while it's moving

// Navbar renders two NavConsoles (desktop + mobile); return the one that's visible
function findConsole(): HTMLElement | null {
  const els = document.querySelectorAll<HTMLElement>("[data-console-slot]");
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

type Box = { left: number; top: number; width: number; height: number };

type Sim = {
  mode: Mode;
  x: number; y: number; vx: number; vy: number; // offset from home + velocity
  tx: number; ty: number; // where the spring is pulling to
  tilt: number;
  seatY: number;
  acc: number; // leftover time not yet simulated
  pointerId: number | null;
  downX: number; downY: number; grabX: number; grabY: number;
  moved: boolean;
  raf: number; last: number;
  console: HTMLElement | null;
  reduced: boolean;
};

const newSim = (): Sim => ({
  mode: "idle",
  x: 0, y: 0, vx: 0, vy: 0,
  tx: 0, ty: 0,
  tilt: 0, seatY: 0, acc: 0,
  pointerId: null,
  downX: 0, downY: 0, grabX: 0, grabY: 0,
  moved: false,
  raf: 0, last: 0,
  console: null,
  reduced: false,
});

type DraggableCartProps = {
  link: NavLink;
  /** Called each time a press turns into a real drag (not on a plain click) */
  onGrab?: () => void;
  /** Offsets the idle float so several carts don't bob in unison */
  floatDelayMs?: number;
};

export default function DraggableCart({ link, onGrab, floatDelayMs = 0 }: DraggableCartProps) {
  const router = useRouter();
  const slotRef = useRef<HTMLDivElement>(null); // home position, stays in the page layout
  const cartRef = useRef<HTMLDivElement>(null); // the moving cart, portaled to <body>
  // All physics state lives in a ref so animation frames never trigger re-renders.
  // Only read sim.current inside handlers, effects and the animation loop.
  const sim = useRef<Sim>(newSim());

  const [base, setBase] = useState<Box | null>(null);
  const [away, setAway] = useState(false); // show the dashed "home" slot while the cart is out
  const [seated, setSeated] = useState(false); // being pushed into the console: show its shading

  const paint = () => {
    const s = sim.current;
    const el = cartRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${s.tilt}deg)`;
  };

  // Mode also goes on the element so CSS can pause or stop the idle float animation
  const setMode = (m: Mode) => {
    sim.current.mode = m;
    const el = cartRef.current;
    if (!el) return;
    if (m === "idle") delete el.dataset.cartState;
    else el.dataset.cartState = m;
  };

  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;

    // Fresh start every time the page is shown. Next can keep this page alive in the
    // background after you navigate away, and it used to come back stuck in "done".
    const prev = sim.current;
    cancelAnimationFrame(prev.raf);
    if (prev.console) delete prev.console.dataset.cartOver;
    sim.current = newSim();
    sim.current.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMode("idle");
    paint();

    // Track where home is on screen. The cart is position: fixed in a portal so it
    // can leave the page's overflow-hidden / isolate box and sit over the navbar.
    // Check every frame: the slot can move without resizing (images loading, page
    // transitions, the navbar settling), and no observer reports that.
    let watch = 0;
    let last: Box | null = null;
    const check = () => {
      const r = slot.getBoundingClientRect();
      const moved =
        !last ||
        Math.abs(r.left - last.left) > 0.5 ||
        Math.abs(r.top - last.top) > 0.5 ||
        Math.abs(r.width - last.width) > 0.5 ||
        Math.abs(r.height - last.height) > 0.5;
      if (moved) {
        last = { left: r.left, top: r.top, width: r.width, height: r.height };
        setBase(last);
      }
      watch = requestAnimationFrame(check);
    };
    watch = requestAnimationFrame(check);

    return () => {
      cancelAnimationFrame(watch);
      const s = sim.current;
      cancelAnimationFrame(s.raf);
      if (s.console) delete s.console.dataset.cartOver;
      // Leaving the page: put the cart back home for next time
      setAway(false);
      setSeated(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load the next page ahead of time so the first grab doesn't compete with a fetch
  useEffect(() => {
    router.prefetch(link.href);
  }, [router, link.href]);

  const isActive = () => {
    const m = sim.current.mode;
    return m !== "idle" && m !== "done";
  };

  // Tells the console a cart is over it (or going in), and which color to light up
  const setHover = (on: boolean) => {
    const c = sim.current.console;
    if (!c) return;
    if (on) {
      c.style.setProperty("--cart-over-accent", link.accentColor);
      c.dataset.cartOver = "";
    } else {
      delete c.dataset.cartOver;
    }
  };

  // Is the cart's center over the console (with some slack)?
  const overConsole = () => {
    const s = sim.current;
    const slot = slotRef.current;
    if (!s.console || !slot) return false;
    const r = s.console.getBoundingClientRect();
    const o = slot.getBoundingClientRect();
    const cx = o.left + o.width / 2 + s.x;
    const cy = o.top + o.height / 2 + s.y;
    return (
      cx > r.left - DROP_PADDING && cx < r.right + DROP_PADDING &&
      cy > r.top - DROP_PADDING && cy < r.bottom + DROP_PADDING
    );
  };

  // Offset from home to where NavConsole draws an inserted cart. The cart sits in the
  // [data-console-seat] span (flex items-end), so its bottom-left matches the span's.
  const seatOffset = (consoleEl: HTMLElement, slot: HTMLElement) => {
    const o = slot.getBoundingClientRect();
    const seat = consoleEl.querySelector<HTMLElement>("[data-console-seat]");
    if (seat) {
      const r = seat.getBoundingClientRect();
      return { x: r.left - o.left, y: r.bottom - o.bottom, height: o.height };
    }
    // No seat marker: center it on the console's top edge
    const r = consoleEl.getBoundingClientRect();
    return {
      x: r.left + r.width / 2 - (o.left + o.width / 2),
      y: r.top + consoleEl.clientTop - o.top - o.height / 2,
      height: o.height,
    };
  };

  const onSettle = () => {
    const s = sim.current;
    if (s.mode === "return") {
      setMode("idle");
      setAway(false);
    } else if (s.mode === "slot") {
      // Lined up above the seat: push it down in
      setMode("insert");
      s.ty = s.seatY;
      setSeated(true);
    } else if (s.mode === "insert") {
      // Sitting exactly where the Navbar will draw it, so the page swap is seamless
      setMode("done");
      handOffCart(link.href);
      router.push(link.href);
    }
  };

  const step = (now: number) => {
    const s = sim.current;
    if (!isActive()) return;
    const dt = s.last ? clamp((now - s.last) / 1000, 0, MAX_FRAME) : 0;
    s.last = now;
    const mode = s.mode as MovingMode;

    if (s.reduced && mode !== "drag") {
      s.x = s.tx; s.y = s.ty; s.vx = 0; s.vy = 0;
    } else {
      const { k, c } = SPRINGS[mode];
      s.acc += dt;
      while (s.acc >= SIM_STEP) {
        s.vx += (k * (s.tx - s.x) - c * s.vx) * SIM_STEP;
        s.vy += (k * (s.ty - s.y) - c * s.vy) * SIM_STEP;
        s.x += s.vx * SIM_STEP;
        s.y += s.vy * SIM_STEP;
        s.acc -= SIM_STEP;
      }
    }

    // Ease the tilt toward its target so speed spikes don't make it twitch
    const tiltTarget = s.reduced ? 0 : clamp(s.vx * 0.012, -MAX_TILT, MAX_TILT);
    s.tilt += (tiltTarget - s.tilt) * (1 - Math.exp(-dt * 14));
    paint();

    const settled =
      mode !== "drag" &&
      Math.hypot(s.tx - s.x, s.ty - s.y) < 0.5 &&
      Math.hypot(s.vx, s.vy) < 10;
    if (settled) {
      s.x = s.tx; s.y = s.ty; s.vx = 0; s.vy = 0; s.tilt = 0;
      paint();
      onSettle();
    }

    if (isActive()) s.raf = requestAnimationFrame(step);
  };

  const run = () => {
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    s.last = 0; // first frame measures from itself, so no negative or huge time step
    s.acc = 0;
    s.raf = requestAnimationFrame(step);
  };

  const startInsert = (consoleEl: HTMLElement) => {
    const s = sim.current;
    const slot = slotRef.current;
    if (!slot) return;
    const seat = seatOffset(consoleEl, slot);
    s.console = consoleEl;
    setHover(true); // stay powered on while it goes in, so it hands off lit to the next page
    setMode("slot");
    s.seatY = seat.y;
    s.tx = seat.x;
    s.ty = seat.y - seat.height * HOVER_RATIO;
    setAway(true);
    run();
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (e.button !== 0 || s.mode === "slot" || s.mode === "insert" || s.mode === "done") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.pointerId = e.pointerId;
    s.downX = e.clientX;
    s.downY = e.clientY;
    // Grab relative to where the cart is now, so catching it mid-flight doesn't jump
    s.grabX = e.clientX - s.x;
    s.grabY = e.clientY - s.y;
    s.moved = false;
    if (s.mode === "return") {
      // Caught on the way home: hold it in place
      setMode("drag");
      s.tx = s.x;
      s.ty = s.y;
    }
    s.console = findConsole();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (e.pointerId !== s.pointerId) return;
    if (!s.moved) {
      if (Math.hypot(e.clientX - s.downX, e.clientY - s.downY) < DRAG_THRESHOLD) return;
      s.moved = true;
      const wasMoving = s.mode === "drag";
      setMode("drag");
      setAway(true);
      onGrab?.();
      if (!wasMoving) run();
    }
    // The tether makes the cart lag a bit more the farther it gets from home
    s.tx = (e.clientX - s.grabX) * (1 - TETHER);
    s.ty = (e.clientY - s.grabY) * (1 - TETHER);
    setHover(overConsole());
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const s = sim.current;
    if (e.pointerId !== s.pointerId) return;
    s.pointerId = null;

    if (s.moved && !cancelled && s.console && overConsole()) {
      startInsert(s.console);
      return;
    }
    // Let go anywhere else: gravity takes it home
    setHover(false);
    const wasMoving = isActive();
    setMode("return");
    s.tx = 0;
    s.ty = 0;
    if (!wasMoving) run();
  };

  // Capture phase runs before next/link's onClick, so preventDefault stops its navigation.
  // A plain click or Enter key plays the insert animation, which shows people how it works.
  const onClickCapture = (e: ReactMouseEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (s.moved) {
      e.preventDefault();
      s.moved = false;
      return;
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let new-tab clicks behave like a normal link
    e.preventDefault();
    if (s.mode === "slot" || s.mode === "insert" || s.mode === "done") return;

    const c = findConsole();
    if (!c || s.reduced) {
      setMode("done");
      router.push(link.href);
      return;
    }
    startInsert(c);
  };

  const cart = <NavCart link={link} placement="floating" seated={seated} />;

  return (
    <>
      {/* Home slot: same size as the cart; shows a dashed outline while the cart is out */}
      <div
        ref={slotRef}
        className={`flex h-12 lg:h-24 w-24 lg:w-48`}
      >
        {/* Server render + first client paint: cart sits inline until it's measured */}
        {!base && cart}
      </div>

      {base &&
        createPortal(
          <div
            ref={cartRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endDrag(e, false)}
            onPointerCancel={(e) => endDrag(e, true)}
            onClickCapture={onClickCapture}
            onDragStart={(e) => e.preventDefault()} // block native link/image dragging
            className="cart-drag fixed z-20 flex font-pixel-mono select-none cursor-grab active:cursor-grabbing"
            style={{
              left: base.left,
              top: base.top,
              width: base.width,
              height: base.height,
              touchAction: "none", // so touch drags don't scroll the page
              "--float-delay": `${floatDelayMs}ms`, // read by .cart-float
            } as CSSProperties}
          >
            {cart}
          </div>,
          document.body
        )}
    </>
  );
}