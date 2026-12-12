// Joins map markers (by slug) to the full project records (by id),
// plus the game-flavored labels the project view uses.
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

export const QUEST_TYPES: Record<ProjectKind, string> = {
  personal: "Solo Quest",
  team: "Party Quest",
  client: "Contract",
  "open-source": "Guild Quest",
};

export type Rarity = { label: string; color: string };

export function rarityOf(featured: boolean | undefined): Rarity {
  return featured
    ? { label: "Legendary", color: "#c9822f" }
    : { label: "Rare", color: "#3f7f99" };
}

export type Achievement = { id: string; icon: string; title: string; detail: string };

/** Achievements are earned from the data, so they're always true to the project. */
export function achievementsFor(p: ProjectDetails): Achievement[] {
  const skills = new Set<SkillId>(Object.values(p.stack).flat());
  const layers = Object.values(p.stack).filter((s) => s && s.length > 0).length;
  const list: Achievement[] = [];

  if (p.liveUrl)
    list.push({ id: "shipped", icon: "⚑", title: "Shipped", detail: "Live in production" });
  if (p.kind === "client")
    list.push({ id: "contract", icon: "✦", title: "Contract Fulfilled", detail: "Built for a real client" });
  if (p.kind === "team" || skills.has("teamwork"))
    list.push({ id: "party", icon: "⚔", title: "Party Play", detail: "Built with a team" });
  if (p.kind === "open-source")
    list.push({ id: "guild", icon: "⛬", title: "Guild Contributor", detail: "Open source" });
  if (skills.has("product"))
    list.push({ id: "leader", icon: "♛", title: "Party Leader", detail: "Led as PM / product owner" });
  if (skills.has("hackathon"))
    list.push({ id: "hackathon", icon: "⏱", title: "Speedrun", detail: "Built at a hackathon" });
  if (skills.has("accessibility") || skills.has("wcag"))
    list.push({ id: "a11y", icon: "◎", title: "Open to All", detail: "Accessibility-first" });
  if (skills.has("testing"))
    list.push({ id: "tests", icon: "✔", title: "No Regressions", detail: "Automated tests" });
  if (skills.has("seo"))
    list.push({ id: "seo", icon: "⌕", title: "Found in the Wild", detail: "Built for search" });
  if (layers >= 6)
    list.push({ id: "fullstack", icon: "❖", title: "Full-Stack Arsenal", detail: `${layers} stack layers` });

  return list;
}
