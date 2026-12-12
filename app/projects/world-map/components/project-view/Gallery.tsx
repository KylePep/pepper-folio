import { useEffect, useState } from "react";

type Props = { title: string; images: string[] };

/**
 * Framed screenshot viewer with prev/next, ←/→ keys and a thumbnail strip.
 * Images that fail to load are dropped. Remount it (key) per project to reset.
 */
export function Gallery({ title, images }: Props) {
  const [broken, setBroken] = useState<Set<string>>(() => new Set());
  const [index, setIndex] = useState(0);

  const shown = images.filter((src) => !broken.has(src));
  const count = shown.length;
  const current = Math.min(index, Math.max(count - 1, 0));
  const go = (step: number) => setIndex((current + step + count) % count);
  const markBroken = (src: string) => setBroken((prev) => new Set(prev).add(src));

  // Arrow keys flip through screenshots.
  useEffect(() => {
    if (count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      if (e.key === "ArrowLeft") setIndex((i) => (Math.min(i, count - 1) - 1 + count) % count);
      if (e.key === "ArrowRight") setIndex((i) => (Math.min(i, count - 1) + 1) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count]);

  if (count === 0) return null;

  return (
    <section aria-label={`${title} screenshots`}>
      <Frame>
        <div className="relative aspect-video overflow-hidden bg-stone-900">
          <img
            key={shown[current]}
            src={shown[current]}
            alt={`${title}, screenshot ${current + 1} of ${count}`}
            className="qv-rise h-full w-full object-contain"
            style={{ animationDuration: "260ms" }}
            onError={() => markBroken(shown[current])}
          />

          {count > 1 && (
            <>
              <ArrowButton side="left" onClick={() => go(-1)} />
              <ArrowButton side="right" onClick={() => go(1)} />
              <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5" aria-hidden>
                {shown.map((src, i) => (
                  <span
                    key={src}
                    className={`h-1.5 rounded-full transition-all ${
                      i === current ? "w-5 bg-[var(--accent)]" : "w-1.5 bg-amber-50/60"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </Frame>

      {count > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {shown.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                onClick={() => setIndex(i)}
                aria-label={`Show screenshot ${i + 1}`}
                aria-current={i === current}
                className={`block h-14 w-24 overflow-hidden rounded-sm border-2 transition ${
                  i === current
                    ? "border-[var(--accent)] shadow-[0_0_0_2px_rgb(244_236_216),0_0_10px_var(--accent)]"
                    : "border-amber-900/15 opacity-60 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" onError={() => markBroken(src)} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Dark frame with accent-colored corner brackets. */
function Frame({ children }: { children: React.ReactNode }) {
  const corner = "pointer-events-none absolute h-4 w-4 border-[var(--accent)]";
  return (
    <div className="relative rounded-sm border border-stone-800 bg-stone-800 p-1 shadow-lg">
      {children}
      <span className={`${corner} -left-1 -top-1 border-l-2 border-t-2`} />
      <span className={`${corner} -right-1 -top-1 border-r-2 border-t-2`} />
      <span className={`${corner} -bottom-1 -left-1 border-b-2 border-l-2`} />
      <span className={`${corner} -bottom-1 -right-1 border-b-2 border-r-2`} />
    </div>
  );
}

function ArrowButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={side === "left" ? "Previous screenshot" : "Next screenshot"}
      className={`absolute top-1/2 -translate-y-1/2 ${side === "left" ? "left-2" : "right-2"}
                  flex h-9 w-9 items-center justify-center rounded-full border border-amber-50/30 bg-stone-900/60 text-lg text-amber-50 backdrop-blur transition hover:bg-stone-900/85 hover:text-[var(--accent)]`}
    >
      {side === "left" ? "◂" : "▸"}
    </button>
  );
}
