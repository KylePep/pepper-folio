// app/about/HorizontalRoom.tsx
"use client";

import { useEffect, useRef, type ReactNode } from "react";

const DRAG_THRESHOLD = 5; // px of movement before a press counts as a drag
const FRICTION = 0.95;    // momentum decay per ~16ms frame (closer to 1 = longer glide)

export default function HorizontalRoom({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // ---------- momentum ----------
    let momentumId = 0;
    const stopMomentum = () => cancelAnimationFrame(momentumId);

    const startMomentum = (velocity: number) => {
      let v = velocity; // px per ms
      let last = performance.now();
      const step = (now: number) => {
        const dt = now - last;
        last = now;
        el.scrollLeft += v * dt;
        v *= Math.pow(FRICTION, dt / 16); // same feel at 60Hz or 120Hz
        if (Math.abs(v) > 0.02) momentumId = requestAnimationFrame(step);
      };
      momentumId = requestAnimationFrame(step);
    };

    // ---------- mouse wheel -> horizontal ----------
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      if (el.scrollWidth <= el.clientWidth) return;

      e.preventDefault();
      stopMomentum();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1;
      el.scrollLeft += e.deltaY * unit;
    };

    // ---------- click & drag (mouse only; touch already swipes natively) ----------
    let pointerId: number | null = null;
    let dragging = false;
    let suppressClick = false;
    let startX = 0;
    let startScroll = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      // ignore presses on the scrollbar itself
      if (e.clientY > el.getBoundingClientRect().top + el.clientHeight) return;

      stopMomentum();
      pointerId = e.pointerId;
      dragging = false;
      suppressClick = false;
      startX = lastX = e.clientX;
      startScroll = el.scrollLeft;
      lastT = performance.now();
      velocity = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;

      if (!dragging) {
        if (Math.abs(dx) < DRAG_THRESHOLD) return; // still might be a click
        dragging = true;
        el.setPointerCapture(e.pointerId); // keep getting moves even off the element
        el.dataset.dragging = "";
        window.getSelection()?.removeAllRanges();
      }

      el.scrollLeft = startScroll - dx;

      const now = performance.now();
      const dt = now - lastT;
      if (dt > 0) {
        const v = (lastX - e.clientX) / dt;
        velocity = velocity * 0.2 + v * 0.8; // smooth out jittery samples
      }
      lastX = e.clientX;
      lastT = now;
    };

    const endDrag = (e: PointerEvent, withMomentum: boolean) => {
      if (e.pointerId !== pointerId) return;
      pointerId = null;
      if (!dragging) return; // it was a plain click, let it through

      dragging = false;
      suppressClick = true; // swallow the click that follows a drag
      delete el.dataset.dragging;

      const pausedBeforeRelease = performance.now() - lastT > 80;
      if (withMomentum && !pausedBeforeRelease) startMomentum(velocity);
    };

    const onPointerUp = (e: PointerEvent) => endDrag(e, true);
    const onPointerCancel = (e: PointerEvent) => endDrag(e, false);

    // Stop links/buttons from firing when you were actually dragging
    const onClickCapture = (e: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    };

    // Stop the browser's native "drag this image/link" ghost
    const onDragStart = (e: DragEvent) => e.preventDefault();

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerCancel);
    el.addEventListener("click", onClickCapture, true);
    el.addEventListener("dragstart", onDragStart);

    return () => {
      stopMomentum();
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerCancel);
      el.removeEventListener("click", onClickCapture, true);
      el.removeEventListener("dragstart", onDragStart);
    };
  }, []);

  return (
    <div
      ref={ref}
      tabIndex={0}
      className="no-scrollbar h-dvh w-full cursor-grab overflow-x-auto overflow-y-hidden overscroll-x-contain outline-none data-[dragging]:cursor-grabbing data-[dragging]:select-none"
    >
      {children}
    </div>
  );
}