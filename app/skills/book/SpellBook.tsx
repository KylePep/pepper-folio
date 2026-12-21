/* ────────────────────────────────────────────────────────────────────
 * SpellBook: shared two-page spread shell. Plum cover, parchment pages,
 * optional bookmark tabs above, optional paging footer below.
 * ──────────────────────────────────────────────────────────────────── */

import { useId, useRef, useState, type ReactNode } from "react";

export type BookTab = { key: string; label: string; done?: boolean; muted?: boolean };

export type SpellBookProps = {
  title: string;
  tabs?: BookTab[];
  activeTab?: number;
  onTabChange?: (i: number) => void;
  turnIndex: number; // grows when moving forward; drives turn direction
  left: ReactNode;
  right: ReactNode;
  footer?: { label: string; canBack: boolean; canForward: boolean; onTurn: (d: 1 | -1) => void };
  children?: ReactNode; // overlays drawn over the spread (the flair card)
};

/** Which way the last turn went; null until the first turn, so nothing animates on mount. */
function useTurnDirection(index: number): 1 | -1 | null {
  const [shown, setShown] = useState(index);
  const [dir, setDir] = useState<1 | -1 | null>(null);
  if (index !== shown) {
    setDir(index > shown ? 1 : -1);
    setShown(index);
  }
  return dir;
}

export default function SpellBook({
  title,
  tabs,
  activeTab = 0,
  onTabChange,
  turnIndex,
  left,
  right,
  footer,
  children,
}: SpellBookProps) {
  const dir = useTurnDirection(turnIndex);
  const uid = useId();
  const hasTabs = !!tabs && tabs.length > 0;
  const tabId = (i: number) => `${uid}-tab-${i}`;
  const spreadId = `${uid}-spread`;
  const tabEls = useRef<(HTMLButtonElement | null)[]>([]);

  /** Roving tabindex: arrows wrap, Home/End jump; focus follows selection. */
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const n = tabs?.length ?? 0;
    const next =
      e.key === "ArrowRight" ? (i + 1) % n
      : e.key === "ArrowLeft" ? (i - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    onTabChange?.(next);
    tabEls.current[next]?.focus();
  };

  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      {...(hasTabs ? {} : { role: "region", "aria-label": title })}
    >
      {tabs && hasTabs && (
        <div role="tablist" aria-label={title} className="flex gap-[3px] px-2.5">
          {tabs.map((t, i) => {
            const selected = i === activeTab;
            return (
              <button
                key={t.key}
                id={tabId(i)}
                role="tab"
                type="button"
                ref={(el) => {
                  tabEls.current[i] = el;
                }}
                aria-controls={spreadId}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onKeyDown={(e) => onTabKey(e, i)}
                onClick={() => onTabChange?.(i)}
                className={`flex h-6 min-w-0 shrink items-center gap-1 truncate border-2 border-b-0 border-[#2a1a10] px-1.5 font-pixel-mono text-[7px] uppercase leading-none md:px-2.5 md:text-[8px] ${
                  selected
                    ? "relative z-10 -mb-0.5 bg-[#f4ecd8] text-[#3f3222]"
                    : `bg-[#6b3b5a] text-[#f4ecd8]/75 hover:text-[#f4ecd8] ${t.muted ? "opacity-40" : ""}`
                }`}
              >
                {t.done && <span aria-hidden>✓</span>}
                <span className="truncate">{t.label}</span>
                {t.done && <span className="sr-only">, filled</span>}
                {t.muted && <span className="sr-only">, locked</span>}
              </button>
            );
          })}
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 flex-col border-[3px] border-[#2a1a10] bg-[#1b1626] p-1.5 shadow-[0_4px_0_#2a1a10]">
        <div className="relative min-h-0 flex-1 [perspective:1400px]">
          <div
            id={spreadId}
            {...(hasTabs ? { role: "tabpanel", "aria-labelledby": tabId(activeTab) } : {})}
            className="relative flex h-full overflow-hidden bg-[#f4ecd8] font-pixel-sans text-[#3f3222]"
          >
            <div className="min-w-0 flex-1 overflow-hidden p-2 md:p-3">{left}</div>
            <div className="min-w-0 flex-1 overflow-hidden p-2 md:p-3">{right}</div>
            {/* spine shading */}
            <div className="pointer-events-none absolute inset-y-0 left-1/2 -ml-[3px] w-1.5 bg-gradient-to-r from-transparent via-black/20 to-transparent" />
          </div>
          {dir !== null && (
            <div
              key={turnIndex}
              aria-hidden
              className={`pointer-events-none absolute inset-y-0 w-1/2 bg-[#e9dcb8] shadow-[inset_0_0_12px_rgba(63,50,34,0.35)] ${
                dir > 0 ? "book-turn-fwd left-1/2" : "book-turn-back right-1/2"
              }`}
            />
          )}
          {children}
        </div>

        {footer && (
          <div className="flex h-8 shrink-0 items-center justify-between pt-1 text-[#f4ecd8]">
            <button
              type="button"
              onClick={() => footer.onTurn(-1)}
              disabled={!footer.canBack}
              aria-label="Previous page"
              className="px-2 text-xl leading-none disabled:opacity-25"
            >
              <span className="hn hn-angle-left" aria-hidden />
            </button>
            <span className="font-pixel-mono text-[10px] opacity-80">{footer.label}</span>
            <button
              type="button"
              onClick={() => footer.onTurn(1)}
              disabled={!footer.canForward}
              aria-label="Next page"
              className="px-2 text-xl leading-none disabled:opacity-25"
            >
              <span className="hn hn-angle-right" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
