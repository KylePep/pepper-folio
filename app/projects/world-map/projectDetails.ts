// Joins map markers (by slug) to the full project records (by id),
// plus the labels the project view uses.
// Adjust this import if your data file lives somewhere else.
import {
  projects,
  type Project as ProjectDetails,
  type ProjectKind,
  type SkillId,
} from "@/lib/projects";

export type { ProjectDetails };

const byId = new Map(projects.map((p) => [p.id, p]));

export function getProjectDetails(slug: string): ProjectDetails | undefined {
  return byId.get(slug);
}

export const PROJECT_TYPES: Record<ProjectKind, string> = {
  personal: "Independent Venture",
  team: "Collaborative Venture",
  client: "Client Commission",
  "open-source": "Open-Source Venture",
};

export type Rarity = { label: string; color: string };

export function rarityOf(featured: boolean | undefined): Rarity {
  return featured
    ? { label: "Legendary", color: "#c9822f" }
    : { label: "Rare", color: "#3f7f99" };
}

export type Highlight = { id: string; icon: string; title: string; detail: string };

/** Highlights are derived from the data, so they're always true to the project. */
export function highlightsFor(p: ProjectDetails): Highlight[] {
  const skills = new Set<SkillId>(Object.values(p.stack).flat());
  const layers = Object.values(p.stack).filter((s) => s && s.length > 0).length;
  const list: Highlight[] = [];

  if (p.liveUrl)
    list.push({ id: "shipped", icon: "⚑", title: "Established", detail: "Live in production" });
  if (p.kind === "client")
    list.push({ id: "contract", icon: "✦", title: "Client Commission", detail: "Delivered for a client" });
  if (p.kind === "team" || skills.has("teamwork"))
    list.push({ id: "party", icon: "⚔", title: "Collaborative Build", detail: "Developed with a team" });
  if (p.kind === "open-source")
    list.push({ id: "guild", icon: "⛬", title: "Public Commons", detail: "Open source" });
  if (skills.has("product"))
    list.push({ id: "leader", icon: "♛", title: "Product Leadership", detail: "Led as PM / product owner" });
  if (skills.has("hackathon"))
    list.push({ id: "hackathon", icon: "⏱", title: "Rapid Build", detail: "Developed at a hackathon" });
  if (skills.has("accessibility") || skills.has("wcag"))
    list.push({ id: "a11y", icon: "◎", title: "Accessible", detail: "Designed accessibility-first" });
  if (skills.has("testing"))
    list.push({ id: "tests", icon: "✔", title: "Verified", detail: "Covered by automated tests" });
  if (skills.has("seo"))
    list.push({ id: "seo", icon: "⌕", title: "Well Charted", detail: "Optimized for search" });
  if (layers >= 6)
    list.push({ id: "fullstack", icon: "❖", title: "Full-Stack Scope", detail: `${layers} stack layers` });

  return list;
}
