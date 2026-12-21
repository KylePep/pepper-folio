/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export const TILES_PATH = "/map/world.pmtiles"; // public/map/world.pmtiles
export const PROJECTS_PATH = "/map/projects.geojson"; // public/map/projects.geojson
export const START_SLUG = "portfolio"; // the "You Are Here" point
export const START_ZOOM = 3; // lower = see more of the world at load

// Deep link into the map: /projects?project=<slug> opens that project's full view.
// The map is the source of truth for projects, so other pages link here with this.
export const PROJECT_PARAM = "project";
export const projectMapHref = (slug: string) =>
  `/projects?${PROJECT_PARAM}=${encodeURIComponent(slug)}`;

// Free hosted fonts so labels work right away. Swap for a fantasy font later.
export const GLYPHS =
  "https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf";
export const FONT_REGULAR = ["Noto Sans Regular"];
export const FONT_BOLD = ["Noto Sans Medium"];

export const COLORS = {
  sea: "#a9c8cc",
  coastGlow: "#d6e8e6",
  land: "#eadfbf",
  coastline: "#6f5b3e",
  river: "#5f93b0",
  road: "#8a6d48",
  ink: "#3f3222",
  halo: "#f4ecd8",
  start: "#e0b23c",
  unexplored: "#000000",
  zoneDefault: "#6b5a3e",
  citadel: "#7b5ea7",
  market: "#c9822f",
  workshop: "#3f7f99",
  wilds: "#a8432f",
};

// Where a selected project sits on screen (0–1 across, 0–1 down).
export const FOCUS_POINT = {
  desktop: { x: 0.875, y: 0.5 }, // right half; panel covers the left
  mobile: { x: 0.5, y: 0.1 }, // top half; panel covers the bottom
};
export const CENTER_POINT = { x: 0.5, y: 0.5 };

// Match Tailwind's `md` breakpoint so the map and the panel switch layouts together.
export const MOBILE_QUERY = "(max-width: 767px)";

/* ------------------------------------------------------------------ */
/* Zones — add a new zone here and it's picked up everywhere           */
/* ------------------------------------------------------------------ */

export const ZONE_NAMES: Record<string, string> = {
  citadel: "Professional",
  market: "Freelance",
  workshop: "Projects",
  wilds: "Games",
  unexplored: "Unexplored",
};

export const ZONE_COLORS: Record<string, string> = {
  citadel: COLORS.citadel,
  market: COLORS.market,
  workshop: COLORS.workshop,
  wilds: COLORS.wilds,
  start: COLORS.start,
  unexplored: COLORS.unexplored,
};

// Azgaar's default biome IDs → parchment-friendly colors.
export const BIOME_COLORS: Record<number, string> = {
  1: "#e8cf8a", // hot desert
  2: "#ddd6bb", // cold desert
  3: "#d8c97c", // savanna
  4: "#c6d28c", // grassland
  5: "#a3c172", // tropical seasonal forest
  6: "#93b56d", // temperate deciduous forest
  7: "#74a25b", // tropical rainforest
  8: "#6f9c6c", // temperate rainforest
  9: "#819d7c", // taiga
  10: "#cbd0c1", // tundra
  11: "#f3f5f2", // glacier
  12: "#97ab8c", // wetland
};
