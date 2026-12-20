"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { COLLECTIBLES, type CollectibleId } from "@/lib/collectiblesData";

const SHOW_MS = 3500; // how long the toast stays up
const FADE_MS = 300; // must match duration-300 below

export interface CollectToast {
  id: CollectibleId;
  /** Changes on every collect, so a new toast restarts its timer */
  key: number;
}

interface CollectibleToastProps {
  toast: CollectToast | null;
  count: number;
  total: number;
  onDone: () => void;
}

/**
 * Rendered once by CollectiblesProvider. The outer live region is always on the
 * page so screen readers announce each new toast.
 */
export function CollectibleToast({ toast, count, total, onDone }: CollectibleToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4"
    >
      {toast && (
        <ToastCard key={toast.key} id={toast.id} count={count} total={total} onDone={onDone} />
      )}
    </div>
  );
}

function ToastCard({
  id,
  count,
  total,
  onDone,
}: {
  id: CollectibleId;
  count: number;
  total: number;
  onDone: () => void;
}) {
  const [shown, setShown] = useState(false);
  const item = COLLECTIBLES[id];

  useEffect(() => {
    // Two frames so the hidden state paints first and the slide-in animates
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setShown(true));
    });
    const hide = setTimeout(() => setShown(false), SHOW_MS);
    const done = setTimeout(onDone, SHOW_MS + FADE_MS);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(hide);
      clearTimeout(done);
    };
  }, [onDone]);

  const foundAll = count === total;

  return (
    <div
      className={`pointer-events-auto flex items-center gap-3 rounded-md border-2 border-stone-700 bg-stone-900/95 px-4 py-3 font-pixel-mono text-stone-100 shadow-lg motion-safe:transition-all motion-safe:duration-300 ${shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
    >
      <img
        src={item.image}
        alt=""
        width={40}
        height={40}
        className="h-10 w-10 [image-rendering:pixelated]"
      />
      <div className="text-xs md:text-sm">
        <p className="font-semibold">Found: {item.name}</p>
        <p className="text-stone-400">
          {foundAll ? "You found them all!" : `${count} / ${total} collected`}
          {" · "}
          <Link href="/more" className="underline hover:text-stone-100">
            See what it unlocked
          </Link>
        </p>
      </div>
    </div>
  );
}