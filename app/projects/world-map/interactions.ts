import type { Map as MapLibreMap } from "maplibre-gl";
import { START_ZOOM } from "./config";
import { PROJECT_MARKER_LAYERS, PROJECTS_SOURCE } from "./style/layers";
import type { Project } from "./types";

type Options = {
  bySlug: Map<string, Project>;
  onPreview: (project: Project) => void;
};

/** Hover highlight + click-to-fly for project markers (circles and stars). */
export function attachProjectInteractions(map: MapLibreMap, { bySlug, onPreview }: Options) {
  let hovered: string | null = null;

  const setHover = (slug: string, hover: boolean) =>
    map.setFeatureState({ source: PROJECTS_SOURCE, id: slug }, { hover });

  map.on("mousemove", PROJECT_MARKER_LAYERS, (e) => {
    const slug = e.features?.[0]?.properties?.slug as string | undefined;
    if (!slug) return;
    map.getCanvas().style.cursor = "pointer";
    if (hovered && hovered !== slug) setHover(hovered, false);
    hovered = slug;
    setHover(slug, true);
  });

  map.on("mouseleave", PROJECT_MARKER_LAYERS, () => {
    map.getCanvas().style.cursor = "";
    if (hovered) setHover(hovered, false);
    hovered = null;
  });

  map.on("click", PROJECT_MARKER_LAYERS, (e) => {
    const slug = e.features?.[0]?.properties?.slug as string | undefined;
    const project = slug ? bySlug.get(slug) : undefined;
    if (!project) return;
    map.flyTo({
      center: project.coordinates,
      zoom: Math.max(map.getZoom(), START_ZOOM + 1),
      speed: 0.8,
    });
    onPreview(project);
  });
}