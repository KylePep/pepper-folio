import { ZONE_NAMES } from "../config";
import type { Project } from "../types";

type Props = { project: Project; onClose: () => void; onSelect: (project: Project) => void };

export function ProjectCard({ project, onClose, onSelect }: Props) {
  const zoneName = project.zone ? ZONE_NAMES[project.zone] : undefined;

  return (
    <aside className="absolute left-4 top-16 z-10 w-80 max-w-[calc(100%-2rem)] overflow-hidden rounded-lg border border-amber-900/30 bg-[#f4ecd8] text-stone-800 shadow-xl">
      {project.thumbnail && <Thumbnail src={project.thumbnail} />}

      <div className="p-4">
        <div className="mb-1 flex items-start justify-between gap-2">
          <h3 className="text-sm md:text-lg font-semibold leading-tight">{project.title}</h3>
          <CloseButton onClick={onClose} />
        </div>

        {zoneName && (
          <p className="mb-3 text-xs uppercase tracking-widest text-stone-500 font-pixel-sans">{zoneName}</p>
        )}

        <TagList tags={project.tags} />

        <button onClick={() => onSelect(project)} className="inline-block rounded bg-stone-800 px-3 py-1.5 text-xs md:text-sm text-amber-50 hover:bg-stone-700 font-pixel-mono">
          Explore →
        </button>
      </div>
    </aside>
  );
}

function Thumbnail({ src }: { src: string }) {
  return (
    <img
      src={src}
      alt=""
      className="h-40 w-full object-cover"
      onError={(e) => (e.currentTarget.style.display = "none")}
    />
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Close"
      className="rounded px-2 text-xl leading-none text-stone-500 hover:bg-stone-200"
    >
      ×
    </button>
  );
}

function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="mb-4 flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-amber-900/10 px-2 py-0.5 text-xs font-pixel-sans">
          {tag}
        </li>
      ))}
    </ul>
  );
}
