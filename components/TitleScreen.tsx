"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

/* ───────────────────────── types ───────────────────────── */

type Phase = "checking" | "open" | "closing" | "closed";

/** How long a dismissal is remembered. */
export type TitleScreenRemember = "session" | "forever" | "never";

export type TitleScreenControl = {
  /** Key caps to show, e.g. ["←", "→"] or ["Drag"] */
  keys: string[];
  /** What they do, e.g. "Move" */
  action: string;
};

export type TitleScreenProps = {
  /** Unique per page. Used as the storage key for "already seen". */
  id: string;
  title: string;
  subtitle?: string;
  /** How to interact + what the goal is. String or JSX. */
  description?: ReactNode;
  /** Optional control legend rendered as key caps. */
  controls?: TitleScreenControl[];
  startLabel?: string;
  /** Default "session": shows once per tab session. */
  remember?: TitleScreenRemember;
  /** Any CSS color. Drives title, subtitle and start prompt. */
  accent?: string;
  /** Small "?" button that reopens the title screen after dismissal. */
  showHelpButton?: boolean;
  /** Tailwind position classes for the "?" button. */
  helpButtonClassName?: string;
  /** Tailwind max-height for the content panel. Default "max-h-3/4" (75% of the page area). */
  maxHeightClassName?: string;
  /** Fires when the player starts (or immediately for returning visitors). */
  onStart?: () => void;
  /**
   * Skip the title screen on this visit without marking it as seen, e.g. when a
   * deep link should land straight on the content. Turning it on later closes an open title screen.
   * `onStart` does not fire for a skipped visit.
   */
  skip?: boolean;
  children: ReactNode;
};

/* ───────────────────────── context ───────────────────────── */

type TitleScreenContextValue = {
  /** false while the title screen is up — use it to pause game loops / input. */
  started: boolean;
  /** Re-open the title screen (e.g. from your own help button). */
  open: () => void;
};

const TitleScreenContext = createContext<TitleScreenContextValue>({
  started: true,
  open: () => { },
});

export const useTitleScreen = () => useContext(TitleScreenContext);

/* ───────────────────────── helpers ───────────────────────── */

const FADE_MS = 400;
const START_KEYS = new Set(["Enter", " ", "Escape"]);

function getStorage(remember: TitleScreenRemember): Storage | null {
  if (typeof window === "undefined" || remember === "never") return null;
  try {
    return remember === "forever" ? window.localStorage : window.sessionStorage;
  } catch {
    return null; // private mode / storage blocked
  }
}

/* ───────────────────────── component ───────────────────────── */

export default function TitleScreen({
  id,
  title,
  subtitle,
  description,
  controls,
  startLabel = "Press Start",
  remember = "session",
  accent = "#f5c542",
  showHelpButton = true,
  helpButtonClassName = "top-4 right-4",
  maxHeightClassName = "max-h-3/4",
  onStart,
  skip = false,
  children,
}: TitleScreenProps) {
  const [phase, setPhase] = useState<Phase>("checking");
  const startRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const swallowKeyUp = useRef<string | null>(null);
  const onStartRef = useRef(onStart);
  onStartRef.current = onStart;

  // The page can stay mounted between visits, so a later deep link still has to get past an open screen.
  const [prevSkip, setPrevSkip] = useState(skip);
  if (skip !== prevSkip) {
    setPrevSkip(skip);
    if (skip && (phase === "open" || phase === "checking")) setPhase("closed");
  }

  const titleId = useId();
  const descId = useId();
  const storageKey = `title-screen:${id}`;

  const started = phase === "closing" || phase === "closed";

  // After hydration: returning visitors skip straight to the fade-out; skipped visits go straight in.
  // Only the first check decides: Cache Components keeps pages mounted while hidden and re-runs
  // their effects when they're shown again, which must not reopen a screen already dealt with.
  const decided = useRef(false);
  useEffect(() => {
    if (decided.current) return;
    decided.current = true;
    const seen = getStorage(remember)?.getItem(storageKey) === "1";
    setPhase(skip ? "closed" : seen ? "closing" : "open");
  }, [remember, storageKey, skip]);

  const start = useCallback(() => {
    setPhase((p) => (p === "open" ? "closing" : p));
  }, []);

  const open = useCallback(() => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setPhase("open");
  }, []);

  // Phase side effects: persistence, callbacks, focus.
  useEffect(() => {
    if (phase === "open") {
      startRef.current?.focus({ preventScroll: true });
    }
    if (phase === "closing") {
      getStorage(remember)?.setItem(storageKey, "1");
      onStartRef.current?.();
      const t = setTimeout(() => setPhase("closed"), FADE_MS);
      return () => clearTimeout(t);
    }
    if (phase === "closed" && lastFocus.current) {
      lastFocus.current.focus({ preventScroll: true });
      lastFocus.current = null;
    }
  }, [phase, remember, storageKey]);

  // While open, eat key events so the page's own handlers (jump, pan, etc.) don't fire.
  useEffect(() => {
    if (phase !== "open") return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.stopImmediatePropagation();
      if (START_KEYS.has(e.key)) {
        e.preventDefault();
        swallowKeyUp.current = e.key;
        start();
      } else if (e.key === "Tab") {
        e.preventDefault();
        startRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [phase, start]);

  // Swallow the keyup of the key that dismissed us, so e.g. Space doesn't also trigger a jump.
  useEffect(() => {
    const onKeyUp = (e: KeyboardEvent) => {
      if (swallowKeyUp.current === e.key) {
        swallowKeyUp.current = null;
        e.stopImmediatePropagation();
      }
    };
    window.addEventListener("keyup", onKeyUp, true);
    return () => window.removeEventListener("keyup", onKeyUp, true);
  }, []);

  return (
    <TitleScreenContext.Provider value={{ started, open }}>
      <div className="relative isolate h-full w-full">
        {/* page content — inert (unfocusable, unclickable) while the title screen is up */}
        <div className="h-full w-full" inert={!started}>
          {children}
        </div>

        {showHelpButton && phase === "closed" && (
          <button
            type="button"
            onClick={open}
            aria-label={`How to play: ${title}`}
            title="How to play"
            style={{ "--ts-accent": accent } as CSSProperties}
            className={`absolute z-40 grid size-9 place-items-center border-2 border-white/50 border-b-4 bg-black/60 font-pixel-mono text-xs text-(--ts-accent) opacity-70 transition hover:opacity-100 active:translate-y-0.5 active:border-b-2 ${helpButtonClassName}`}
          >
            ?
          </button>
        )}

        {phase !== "closed" && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            onClick={start}
            style={{ "--ts-accent": accent, transitionDuration: `${FADE_MS}ms` } as CSSProperties}
            className={`absolute inset-0 z-200 flex cursor-pointer justify-center overflow-hidden bg-black/80 p-6 backdrop-blur-sm transition-opacity ease-out ${phase === "closing" ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
          >
            {/* CRT scanlines + vignette */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgb(255_255_255/0.035)_0px,rgb(255_255_255/0.035)_1px,transparent_1px,transparent_3px)]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-radial from-transparent from-40% to-black/70"
            />

            <div
              className={`relative flex h-full w-full max-w-2xl flex-col items-center gap-4 overflow-x-hidden overflow-y-auto text-center text-white transition duration-500 ease-out ${maxHeightClassName} ${phase === "open" ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                }`}
            >
              <div className="flex flex-col items-center gap-1">
                <h2
                  id={titleId}
                  className="font-pixel-mono text-2xl leading-tight text-(--ts-accent) [text-shadow:4px_4px_0_rgb(0_0_0/0.85)] sm:text-lg md:text-2xl"
                >
                  {title}
                </h2>
                {subtitle && (
                  <p className="font-pixel-sans text-xl uppercase tracking-[0.3em] text-white/70 sm:text-2xl">
                    {subtitle}
                  </p>
                )}
              </div>

              {/* pixel divider */}
              <div aria-hidden className="flex gap-1.5">
                {Array.from({ length: 7 }).map((_, i) => (
                  <span
                    key={i}
                    className={`size-1.5 ${i === 3 ? "bg-(--ts-accent)" : "bg-white/30"}`}
                  />
                ))}
              </div>

              {description && (
                <div
                  id={descId}
                  className="max-w-xl space-y-3 font-pixel-sans text-xl leading-snug text-white/85 sm:text-2xl"
                >
                  {description}
                </div>
              )}

              {controls && controls.length > 0 && (
                <ul className="grid gap-2 font-pixel-sans text-xl text-white/80">
                  {controls.map((c) => (
                    <li key={c.action} className="flex items-center justify-center gap-3">
                      <span className="flex gap-1">
                        {c.keys.map((k) => (
                          <kbd
                            key={k}
                            className="min-w-8 border-2 border-b-4 border-white/50 bg-white/5 px-2 py-1 font-pixel-mono text-[10px] text-white"
                          >
                            {k}
                          </kbd>
                        ))}
                      </span>
                      <span>{c.action}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-2 flex flex-col items-center gap-3">
                <button
                  ref={startRef}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    start();
                  }}
                  className="font-pixel-mono text-sm text-(--ts-accent) outline-none motion-safe:animate-blink focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white/60 sm:text-base"
                >
                  ▶ {startLabel}
                </button>
                <p className="font-pixel-sans text-lg text-white/40">
                  <span className="pointer-fine:hidden">tap anywhere to begin</span>
                  <span className="hidden pointer-fine:inline">click anywhere or press Enter</span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </TitleScreenContext.Provider>
  );
}