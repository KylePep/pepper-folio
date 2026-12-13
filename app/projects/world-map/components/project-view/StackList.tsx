import { useState } from "react";
import { SKILLS, STACK_LAYERS, type ProjectStack, type SkillId } from "@/lib/projects";

/** The project's tech as an inventory: one row of item slots per stack layer. */
export function StackList({ stack }: { stack: ProjectStack }) {
  const layers = STACK_LAYERS.filter(({ id }) => stack[id]?.length);
  if (layers.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      {layers.map(({ id, label }) => (
        <div key={id}>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">{label}</p>
          <ul className="flex flex-wrap gap-2">
            {stack[id]!.map((skillId) => (
              <SkillItem key={skillId} id={skillId} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function SkillItem({ id }: { id: SkillId }) {
  const skill = SKILLS[id];
  const [iconFailed, setIconFailed] = useState(false);
  const showIcon = skill.icon && !iconFailed;

  return (
    <li className="group flex items-center gap-2 rounded-md border border-amber-900/15 bg-white/50 py-1 pl-1 pr-3 text-sm transition hover:-translate-y-px hover:border-[var(--accent)] hover:shadow-sm">
      <span className="qv-slot flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[#efe4c8]">
        {showIcon ? (
          <img
            src={skill.icon}
            alt=""
            className="h-[18px] w-[18px] object-contain"
            onError={() => setIconFailed(true)}
          />
        ) : (
          <span aria-hidden className="font-mono text-[10px] font-bold text-stone-500 group-hover:text-[var(--accent)]">
            {monogram(skill.label)}
          </span>
        )}
      </span>
      {skill.label}
    </li>
  );
}

/** "Tailwind CSS" → "TC", "Docker" → "Do", "C#" → "C#" */
function monogram(label: string) {
  const words = label.replace(/[()/.]/g, " ").split(/\s+/).filter(Boolean);
  return words.length > 1 ? (words[0][0] + words[1][0]).toUpperCase() : label.slice(0, 2);
}
