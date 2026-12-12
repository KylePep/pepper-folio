import type { Project } from "@/lib/projects";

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
      <h3 className="text-xs font-bold md:text-sm">{project.title}</h3>
      <p className="mt-1 line-clamp-3 text-[10px] leading-snug opacity-80 md:line-clamp-none">{project.description}</p>

      {project.liveUrl && (
        <a href={project.liveUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[10px] underline">
          Visit ↗
        </a>
      )}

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