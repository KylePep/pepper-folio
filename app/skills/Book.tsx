/* ────────────────────────────────────────────────────────────────────
 * Book: bookmark tabs on top, one page at a time, page-turn animation,
 * swipe left/right on touch screens, ‹ › at the foot of the page.
 * ──────────────────────────────────────────────────────────────────── */

import { useRef, useState, type ReactNode } from "react";

export type BookPage = {
  key: string;
  label: string;
  content: ReactNode;
  badge?: number; // small count on the tab
  done?: boolean; // ✓ on the tab
  muted?: boolean; // dim the tab
};

type BookProps = {
  title: string;
  pages: BookPage[];
  page: number;
  onPageChange: (i: number) => void;
};

const SWIPE_THRESHOLD = 40;

export default function Book({ title, pages, page, onPageChange }: BookProps) {
  const dir = useTurnDirection(page);
  const touchX = useRef<number | null>(null);

  const turn = (d: 1 | -1) => {
    const n = page + d;
    if (n >= 0 && n < pages.length) onPageChange(n);
  };

  const current = pages[page] ?? pages[0];
  if (!current) return null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <BookTabs title={title} pages={pages} page={page} onPageChange={onPageChange} />

      {/* page */}
      <div
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-md border border-amber-200/40 bg-stone-900 shadow-[0_8px_24px_rgba(0,0,0,0.6)] [perspective:1200px]"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > SWIPE_THRESHOLD) turn(dx < 0 ? 1 : -1);
        }}
      >
        {/* spine shading */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/60 to-transparent" />

        <div
          key={current.key}
          className="h-40 overflow-y-auto py-3 pr-3 pl-6 md:h-auto md:flex-1"
          style={{
            transformOrigin: "left center",
            animation: `${dir > 0 ? "page-fwd" : "page-back"} 380ms ease-out`,
          }}
        >
          {current.content}
        </div>

        <BookFooter page={page} total={pages.length} onTurn={turn} />
      </div>
    </div>
  );
}

/** Remembers which way the last page change went, so the animation turns the right way. */
function useTurnDirection(page: number): 1 | -1 {
  const [shown, setShown] = useState(page);
  const [dir, setDir] = useState<1 | -1>(1);
  if (page !== shown) {
    setDir(page > shown ? 1 : -1);
    setShown(page);
  }
  return dir;
}

function BookTabs({ title, pages, page, onPageChange }: BookProps) {
  return (
    <div role="tablist" aria-label={title} className="flex gap-1 overflow-x-auto px-2 [scrollbar-width:none]">
      {pages.map((p, i) => {
        const selected = i === page;
        return (
          <button
            key={p.key}
            role="tab"
            aria-selected={selected}
            onClick={() => onPageChange(i)}
            className={`flex shrink-0 items-center gap-1 rounded-t-md border border-b-0 px-2.5 pt-1 pb-1.5 text-[10px] uppercase tracking-wide transition-all ${selected
              ? "translate-y-px border-amber-200/40 bg-stone-900 text-amber-100"
              : `border-white/10 bg-black/50 hover:opacity-100 ${p.muted ? "opacity-30" : "opacity-60"}`
              }`}
          >
            {p.done && <span className="text-yellow-400">✓</span>}
            {p.label}
            {!!p.badge && (
              <span className="rounded-full bg-yellow-400 px-1 text-[9px] font-bold leading-tight text-black">{p.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function BookFooter({ page, total, onTurn }: { page: number; total: number; onTurn: (d: 1 | -1) => void }) {
  return (
    <div className="flex items-center justify-between border-t border-white/10 px-3 py-1 text-sm md:text-xl">
      <button onClick={() => onTurn(-1)} disabled={page === 0} className="px-2 disabled:opacity-20" aria-label="Previous page">
        ‹
      </button>
      <span className="opacity-50">
        {page + 1} / {total}
      </span>
      <button onClick={() => onTurn(1)} disabled={page === total - 1} className="px-2 disabled:opacity-20" aria-label="Next page">
        ›
      </button>
    </div>
  );
}