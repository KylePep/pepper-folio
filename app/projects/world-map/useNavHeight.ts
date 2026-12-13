import { useLayoutEffect, type RefObject } from "react";

/**
 * Publishes how much of the bottom of the screen the navbar covers as `--nav-h`
 * on <html>, so overlays (the project panel, map controls) can clear it.
 * Measured from the navbar's top edge to the bottom of the viewport, so a
 * floating navbar's bottom gap is included. Tracks resizes automatically.
 */
export function useNavHeight(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;

    const update = () => {
      const covered = window.innerHeight - el.getBoundingClientRect().top;
      root.style.setProperty("--nav-h", `${Math.max(0, Math.round(covered))}px`);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      root.style.removeProperty("--nav-h");
    };
  }, [ref]);
}
