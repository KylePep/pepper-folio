type Props = { liveUrl?: string; githubUrl?: string };

/** Sticky action bar at the bottom of the panel, like a game's command menu. */
export function ProjectLinks({ liveUrl, githubUrl }: Props) {
  if (!liveUrl && !githubUrl) return null;

  return (
    <div className="flex items-center gap-3">
      {liveUrl && (
        <a
          href={liveUrl}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-2 rounded bg-stone-800 px-2 md:px-4 py-1 md:py-2 text-sm font-semibold text-amber-50 shadow-[0_3px_0_rgb(41_37_36)] transition hover:bg-stone-700 active:translate-y-[3px] active:shadow-none"
        >
          <span className="text-[var(--accent)] transition group-hover:translate-x-0.5">▶</span>
          <span className="text-xs font-pixel-sans">Launch live site</span>
        </a>
      )}
      {githubUrl && (
        <a
          href={githubUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded border border-stone-800 px-2 md:px-4 py-1 md:py-2 text-sm font-semibold shadow-[0_3px_0_rgb(41_37_36/0.35)] transition hover:bg-stone-800 hover:text-amber-50 active:translate-y-[3px] active:shadow-none"
        >
          <span aria-hidden>{"</>"}</span>
          <span className="text-xs font-pixel-sans">View source</span>
        </a>
      )}
    </div>
  );
}
