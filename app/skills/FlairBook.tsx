import { useState } from "react";
import { SKILLS, getFlairPalette, getProjectFlair, type Project, type SkillId } from "@/lib/projects";
import Book, { type BookPage } from "./Book";

const flairPalette = getFlairPalette(); // styling, auth, devops, APIs, practices

/** The left-hand book: flair skills, dimmed when the active project has pulled them into orbit. */
export default function FlairBook({ active }: { active?: Project }) {
  const [page, setPage] = useState(0);
  const pulled = new Set<SkillId>(active ? getProjectFlair(active) : []);

  const pages: BookPage[] = flairPalette.map((group) => ({
    key: group.layer,
    label: group.label,
    badge: group.skills.filter((id) => pulled.has(id)).length,
    content: <FlairPage label={group.label} skills={group.skills} pulled={pulled} />,
  }));

  return <Book title="Flair" pages={pages} page={page} onPageChange={setPage} />;
}

function FlairPage({ label, skills, pulled }: { label: string; skills: readonly SkillId[]; pulled: ReadonlySet<SkillId> }) {
  return (
    <>
      <h3 className="mb-2 text-xs uppercase tracking-wide opacity-60">{label}</h3>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((id) => (
          <span
            key={id}
            className={`rounded-full border px-2 py-0.5 text-xs transition-all duration-500 ${pulled.has(id) ? "border-dashed opacity-20" : "border-white/30 opacity-80"
              }`}
          >
            {SKILLS[id].label}
          </span>
        ))}
      </div>
    </>
  );
}