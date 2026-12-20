import Link from "next/link";
import type { Project } from "@/lib/projects";
import { projectMapHref } from "@/app/projects/world-map/config";

type Props = {
  project: Project;
  position: number; // 0-based index among summoned projects
  count: number;
  onCycle: (step: 1 | -1) => void;
};

export default function SummonedCard({ project, position, count, onCycle }: Props) {
  return (
    <div className="relative flex flex-col gap-2 min-w-48 p-8">
      <div className="absolute top-0 left-0 -z-10 cart-float w-full h-full pixel-bubble" />
      <h3 className="text-xs font-bold md:text-sm">
        <Link href={projectMapHref(project.id)} className="hover:underline">
          {project.title}
        </Link>
      </h3>
      <p className="mt-1 line-clamp-3 text-[10px] leading-snug opacity-80 md:line-clamp-none">{project.description}</p>

      <div className="mt-1 flex flex-wrap items-center gap-3 text-[10px]">
        {/* The map is the source of truth: open this project's full view there. */}
        <Link
          href={projectMapHref(project.id)}
          className="rounded bg-stone-800 px-2 py-1 font-pixel-mono text-amber-50 hover:bg-stone-700"
        >
          View on map →
        </Link>
        {project.liveUrl && (
          <a href={project.liveUrl} target="_blank" rel="noreferrer" className="underline">
            Visit ↗
          </a>
        )}
      </div>

      {count > 1 && (
        <div className="mt-1 flex items-center justify-center gap-2 text-xs">
          <button className="px-1" onClick={() => onCycle(-1)} aria-label="Previous project">
            ‹
          </button>
          <span className="opacity-60">
            {position + 1}/{count}
          </span>
          <button className="px-1" onClick={() => onCycle(1)} aria-label="Next project">
            ›
          </button>
        </div>
      )}
    </div>
  );
}