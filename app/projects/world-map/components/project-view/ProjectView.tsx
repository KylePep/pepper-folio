import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { COLORS, ZONE_COLORS, ZONE_NAMES } from "../../config";
import { getProjectDetails, highlightsFor, PROJECT_TYPES, rarityOf } from "../../projectDetails";
import type { Project } from "../../types";
import { Highlights } from "./Highlights";
import { Gallery } from "./Gallery";
import { ProjectLinks } from "./ProjectLinks";
import { StackList } from "./StackList";

type Props = { project: Project; onClose: () => void };

export function ProjectView({ project, onClose }: Props) {
  const details = getProjectDetails(project.slug);
  // The project record decides whether there's a live site. The map marker's url is only a
  // fallback for markers with no record, since for some projects it points at the repo.
  const liveUrl = details ? details.liveUrl : project.url || undefined;
  const panelRef = useRef<HTMLElement>(null);

  // Escape closes the panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Start at the top when switching to another project.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [project.slug]);

  const title = details?.title ?? project.title;
  const rarity = rarityOf(details?.featured);
  const accent = (project.zone && ZONE_COLORS[project.zone]) || details?.accent || COLORS.zoneDefault;
  const zoneName = project.zone ? ZONE_NAMES[project.zone] : undefined;
  const images = unique([details?.heroImage ?? project.thumbnail, ...(details?.images ?? [])]);
  const paragraphs = (details?.longDescription ?? "").split(/\n\s*\n/).filter(Boolean);
  const highlights = details ? highlightsFor(details) : [];

  // Each section rises in one after another.
  let step = 0;
  const rise = (): CSSProperties => ({ animationDelay: `${120 + step++ * 70}ms` });

  return (
    <aside
      ref={panelRef}
      role="dialog"
      aria-labelledby="project-title"
      style={{ "--accent": accent, "--rarity": rarity.color } as CSSProperties}
      className="qv-panel absolute inset-x-0 bottom-0 z-50 flex h-4/5 pb-24 mx-4 flex-col overflow-y-auto bg-[#f4ecd8] text-stone-800 shadow-2xl border-t-4 border-[var(--accent)] rounded md:pb-0 md:mt-4 md:inset-x-auto md:inset-y-0 md:left-0 md:h-4/5 md:w-3/4 md:border-r-4 md:border-[var(--accent)] md:mb-0"
    >
      <div className="max-h-full overflow-auto">

        {/* ───── Header ───── */}
        <header className="sticky top-0 z-10 border-b border-amber-900/20 bg-[#f4ecd8] px-3 md:px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="mb-1.5 flex flex-wrap items-start gap-x-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-500">
                <span className="text-[var(--accent)]">
                  ◆ {details ? PROJECT_TYPES[details.kind] : "Project"}
                </span>
                {zoneName && (
                  <>
                    <span aria-hidden>·</span>
                    <span>{zoneName}</span>
                  </>
                )}
              </p>
              <h2 id="project-title" className="text-lg font-bold leading-tight tracking-tight md:text-xl">
                {title}
              </h2>
            </div>

            <div className="flex flex-col-reverse md:flex-row justify-end gap-2">
              <div className="hidden md:block">
                <ProjectLinks
                  liveUrl={liveUrl}
                  githubUrl={details?.githubUrl}
                />
              </div>
              <button
                onClick={onClose}
                aria-label="Close project"
                className="group flex shrink-0 items-center gap-1.5 rounded border border-transparent px-2 py-1 text-stone-500 hover:border-amber-900/20 hover:bg-stone-800/5"
              >
                <kbd className="hidden rounded border border-stone-400/60 px-1 font-mono text-[10px] md:inline">Esc</kbd>
                <span className="text-2xl leading-none group-hover:text-stone-800">×</span>
              </button>
            </div>
          </div>
          <div className="block md:hidden pt-2">
            <ProjectLinks
              liveUrl={liveUrl}
              githubUrl={details?.githubUrl}
            />
          </div>
        </header>

        {/* ───── Body (keyed so animations replay per project) ───── */}
        <div key={project.slug} className="flex flex-1 flex-col gap-9 px-3 md:px-6 py-6">
          {/* empty:hidden collapses the slot if every image fails to load */}
          <div className="qv-rise qv-media-row flex flex-col gap-8 md:flex-row" style={rise()}>
            <Gallery title={title} images={images} />

            {details && (
              <Section title="Overview" className="flex flex-col md:w-1/3 md:shrink-0">
                {/* Stretches to the gallery's height; the inner box scrolls inside it */}
                <div className="relative min-h-0 flex-1">
                  <div className="qv-log-scroll space-y-3">
                    <p className="border-l-2 border-[var(--accent)] pl-3 text-lg italic leading-snug text-stone-900">
                      {details.description}
                    </p>
                    {paragraphs.map((text, i) => (
                      <p key={i} className="leading-relaxed text-stone-700">
                        {text}
                      </p>
                    ))}
                  </div>
                </div>
              </Section>
            )}
          </div>

          {details ? (
            <>
              {highlights.length > 0 && (
                <Section
                  title="Highlights"
                  aside={`${highlights.length} noted`}
                  style={rise()}
                >
                  <Highlights items={highlights} />
                </Section>
              )}

              <Section
                title="Technology Stack"
                aside={`${countSkills(details.stack)} technologies`}
                style={rise()}
              >
                <StackList stack={details.stack} />
              </Section>
            </>
          ) : (
            // No entry in projects.ts yet: show what the map knows.
            project.tags.length > 0 && (
              <Section title="Tags" style={rise()}>
                <ul className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-sm border border-amber-900/20 bg-white/50 px-2.5 py-1 text-sm"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </Section>
            )
          )}
        </div>
      </div>
    </aside>
  );
}

function Section({
  title,
  aside,
  style,
  className,
  children,
}: {
  title: string;
  aside?: string;
  style?: CSSProperties;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`${className} qv-rise`} style={style}>
      <h3 className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-stone-600">
        <span className="text-[var(--accent)]" aria-hidden>
          ◆
        </span>
        {title}
        <span
          className="h-px flex-1 bg-gradient-to-r from-amber-900/30 to-transparent"
          aria-hidden
        />
        {aside && (
          <span className="font-mono text-[10px] tracking-normal text-stone-400">{aside}</span>
        )}
      </h3>
      {children}
    </section>
  );
}

function countSkills(stack: Record<string, readonly string[] | undefined>) {
  return new Set(Object.values(stack).flatMap((s) => s ?? [])).size;
}

function unique(list: (string | undefined)[]): string[] {
  return [...new Set(list.filter((s): s is string => Boolean(s)))];
}
