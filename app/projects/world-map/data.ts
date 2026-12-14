import type { Feature, Point } from "geojson";
import { PROJECTS_PATH } from "./config";
import type { Project, ProjectCollection, ProjectProps } from "./types";

function hasFeaturedTag(tags: string | null | undefined){
  return (tags ?? "").split(",").some((t) => t.trim().toLowerCase() === "featured");
}

// Trim stray spaces/line breaks (e.g. the "\n" in thumbnail) from every text value.
export function cleanCollection(raw: ProjectCollection): ProjectCollection {
  return {
    ...raw,
    features: raw.features.map((f) => {
      const props = Object.fromEntries(
        Object.entries(f.properties ?? {}).map(([k,v]) => [
          k,
          typeof v === "string" ? v.trim() : v,
        ]),
      ) as ProjectProps;
      return { ...f, properties: { ...props, featured: hasFeaturedTag(props.tags)}};
    }),
  };
}

export function toProject(f: Feature<Point, ProjectProps>): Project {
  const p = f.properties ?? {};
  const thumb = p.thumbnail ?? "";
  return {
    slug: p.slug ?? "",
    title: p.title ?? "Untitled",
    tags: (p.tags ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    url: p.url ?? "",
    thumbnail:
      !thumb || thumb.startsWith("/") || thumb.startsWith("http")
        ? thumb
        : `/${thumb}`,
    zone: p.zone ?? null,
    coordinates: f.geometry.coordinates as [number, number],
  };
}

export function indexBySlug(projects: ProjectCollection): Map<string, Project> {
  return new Map(
    projects.features.map((f) => [f.properties?.slug ?? "", toProject(f)]),
  );
}

/** Fetch, clean and index the projects file. */
export async function loadProjects(path = PROJECTS_PATH) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Couldn't load ${path} (${res.status})`);
  const collection = cleanCollection(await res.json());
  return { collection, bySlug: indexBySlug(collection) };
}
