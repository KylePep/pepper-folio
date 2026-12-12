import type { Project } from "../types";

type Props = { project: Project; onClose: () => void };

export function ProjectView({ project, onClose }: Props) {
  return (
    <aside className="absolute inset-x-0 bottom-0 z-20 h-3/4 overflow-y-auto bg-[#f4ecd8] p-6 shadow-2xl text-stone-800
                  md:inset-x-auto md:inset-y-0 md:left-0 md:h-auto md:w-1/2">
      <button onClick={onClose} aria-label="Close" className="float-right text-xl">×</button>
      <h2 className="text-2xl font-semibold ">{project.title}</h2>
      {/* gallery, description, stack, links... */}
    </aside>
  );
}