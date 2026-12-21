import { useRef, type PointerEvent } from "react";

const SWIPE_DISTANCE = 40;

/**
 * Horizontal swipe detection. Swiping left calls onSwipe(1), right calls
 * onSwipe(-1). `consumeSwipe()` reports (once) whether a swipe just ended, so
 * the click that follows it can be suppressed.
 */
export function useSwipe(onSwipe: (delta: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const justSwiped = useRef(false);

  return {
    onPointerDown(e: PointerEvent) {
      justSwiped.current = false;
      start.current = { x: e.clientX, y: e.clientY };
    },
    onPointerMove(e: PointerEvent) {
      const s = start.current;
      // A clearly vertical drag is a scroll, not a swipe.
      if (s && Math.abs(e.clientY - s.y) > Math.abs(e.clientX - s.x) + SWIPE_DISTANCE) {
        start.current = null;
      }
    },
    onPointerUp(e: PointerEvent) {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) >= SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
        justSwiped.current = true;
        // Only the synthetic click right after this pointerup should be swallowed.
        setTimeout(() => {
          justSwiped.current = false;
        }, 0);
        onSwipe(dx < 0 ? 1 : -1);
      }
    },
    onPointerCancel() {
      start.current = null;
    },
    consumeSwipe() {
      const was = justSwiped.current;
      justSwiped.current = false;
      return was;
    },
  };
}
