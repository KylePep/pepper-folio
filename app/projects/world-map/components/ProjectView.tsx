import type { Project } from "../types";

type Props = { project: Project; onClose: () => void };

export function ProjectView({ project, onClose }: Props) {
  return (
    <aside className="absolute inset-y-0 left-0 z-20 w-full max-w-3/4 md:max-w-1/2 overflow-y-auto bg-[#f4ecd8] p-6 shadow-2xl text-stone-800">
      <button onClick={onClose} aria-label="Close" className="float-right text-xl">×</button>
      <h2 className="text-2xl font-semibold ">{project.title}</h2>
      {/* gallery, description, stack, links... */}
    </aside>
  );
}