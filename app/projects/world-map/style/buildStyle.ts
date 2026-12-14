import type { StyleSpecification } from "maplibre-gl";
import { GLYPHS, TILES_PATH } from "../config";
import type { ProjectCollection } from "../types";
import {
  labelLayers,
  PROJECTS_SOURCE,
  projectLayers,
  riverLayers,
  roadLayers,
  terrainLayers,
  WORLD_SOURCE,
  zoneLayers,
} from "./layers";

export function buildStyle(projects: ProjectCollection): StyleSpecification {
  return {
    version: 8,
    glyphs: GLYPHS,
    sources: {
      [WORLD_SOURCE]: {
        type: "vector",
        url: `pmtiles://${window.location.origin}${TILES_PATH}`,
      },
      [PROJECTS_SOURCE]: {
        type: "geojson",
        data: projects,
        promoteId: "slug", // lets us highlight a project on hover
      },
    },
    // Order = draw order (bottom → top)
    layers: [
      ...terrainLayers,
      ...zoneLayers,
      ...riverLayers,
      ...roadLayers,
      ...labelLayers,
      ...projectLayers,
    ],
  };
}
