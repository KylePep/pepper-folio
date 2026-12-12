import type { LayerSpecification } from "maplibre-gl";
import { COLORS, FONT_BOLD, FONT_REGULAR } from "../config";
import {
  biomeColor,
  isFeatured,
  isHovered,
  isPath,
  isStart,
  zoneColor,
  zoneLabel,
} from "./expressions";
import { STAR_PREFIX } from "../markerIcons";

// Source ids shared with buildStyle and the interaction code.
export const WORLD_SOURCE = "world";
export const PROJECTS_SOURCE = "projects";
export const PROJECTS_CLICK_LAYER = "projects-circle";
export const FEATURED_LAYER = "projects-featured";

export const PROJECT_MARKER_LAYERS = [PROJECTS_CLICK_LAYER, FEATURED_LAYER];

const textHalo = (width: number) => ({
  "text-halo-color": COLORS.halo,
  "text-halo-width": width,
});

/* ---------------------------- Terrain ----------------------------- */

export const terrainLayers: LayerSpecification[] = [
  { id: "sea", type: "background", paint: { "background-color": COLORS.sea } },

  // Soft glow around the coast, drawn under the land
  {
    id: "coast-glow",
    type: "line",
    source: WORLD_SOURCE,
    "source-layer": "land",
    paint: { "line-color": COLORS.coastGlow, "line-width": 10, "line-blur": 4 },
  },
  {
    id: "land",
    type: "fill",
    source: WORLD_SOURCE,
    "source-layer": "land",
    paint: { "fill-color": COLORS.land },
  },
  {
    id: "biomes",
    type: "fill",
    source: WORLD_SOURCE,
    "source-layer": "biomes",
    paint: { "fill-color": biomeColor(), "fill-opacity": 0.85 },
  },
  {
    id: "biome-edges",
    type: "line",
    source: WORLD_SOURCE,
    "source-layer": "biomes",
    minzoom: 4,
    paint: { "line-color": COLORS.coastline, "line-opacity": 0.15, "line-width": 0.6 },
  },
  {
    id: "coastline",
    type: "line",
    source: WORLD_SOURCE,
    "source-layer": "land",
    paint: { "line-color": COLORS.coastline, "line-width": 1.5 },
  },
];

/* ----------------------------- Zones ------------------------------ */

// Tinted regions with dashed borders
export const zoneLayers: LayerSpecification[] = [
  {
    id: "zones-fill",
    type: "fill",
    source: WORLD_SOURCE,
    "source-layer": "zones",
    paint: { "fill-color": zoneColor(), "fill-opacity": 0.18 },
  },
  {
    id: "zones-outline",
    type: "line",
    source: WORLD_SOURCE,
    "source-layer": "zones",
    paint: {
      "line-color": zoneColor(),
      "line-width": 1.5,
      "line-opacity": 0.7,
      "line-dasharray": [2, 2],
    },
  },
];

/* --------------------------- Waterways ---------------------------- */

export const riverLayers: LayerSpecification[] = [
  {
    id: "rivers",
    type: "line",
    source: WORLD_SOURCE,
    "source-layer": "rivers",
    paint: {
      "line-color": COLORS.river,
      "line-width": ["interpolate", ["linear"], ["zoom"], 3, 1, 8, 2.5],
    },
  },
];

/* ----------------------------- Roads ------------------------------ */

export const roadLayers: LayerSpecification[] = [
  // Background Azgaar roads: thin and dashed
  {
    id: "roads",
    type: "line",
    source: WORLD_SOURCE,
    "source-layer": "roads",
    filter: ["!", isPath],
    paint: {
      "line-color": COLORS.road,
      "line-width": 4,
      "line-opacity": 0.7,
      "line-dasharray": [3, 2],
    },
  },
  // Your project paths: bold, colored by zone
  {
    id: "paths-casing",
    type: "line",
    source: WORLD_SOURCE,
    "source-layer": "roads",
    filter: isPath,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": COLORS.halo, "line-width": 6 },
  },
  {
    id: "paths",
    type: "line",
    source: WORLD_SOURCE,
    "source-layer": "roads",
    filter: isPath,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": zoneColor(), "line-width": 3 },
  },
];

/* ----------------------------- Labels ----------------------------- */

export const labelLayers: LayerSpecification[] = [
  {
    id: "road-labels",
    type: "symbol",
    source: WORLD_SOURCE,
    "source-layer": "roads",
    filter: ["has", "name"],
    minzoom: 5,
    layout: {
      "symbol-placement": "line",
      "text-field": ["get", "name"],
      "text-font": FONT_REGULAR,
      "text-size": 11,
    },
    paint: { "text-color": COLORS.ink, ...textHalo(1.5) },
  },
  {
    id: "zone-labels",
    type: "symbol",
    source: WORLD_SOURCE,
    "source-layer": "zones",
    maxzoom: 7,
    layout: {
      "text-field": zoneLabel(),
      "text-font": FONT_BOLD,
      "text-size": 18,
      "text-transform": "uppercase",
      "text-letter-spacing": 0.2,
    },
    paint: { "text-color": zoneColor(), ...textHalo(2) },
  },
];

/* ---------------------------- Projects ---------------------------- */

export const projectLayers: LayerSpecification[] = [
  {
    id: "start-halo",
    type: "circle",
    source: PROJECTS_SOURCE,
    filter: isStart,
    paint: { "circle-radius": 16, "circle-color": COLORS.start, "circle-opacity": 0.3 },
  },
  {
    id: PROJECTS_CLICK_LAYER,
    type: "circle",
    source: PROJECTS_SOURCE,
    filter: ["!", isFeatured],
    paint: {
      "circle-radius": ["case", isHovered, 14, isStart, 12, 10],
      "circle-color": ["case", isStart, COLORS.start, zoneColor()],
      "circle-stroke-color": "#ffffff",
      "circle-stroke-width": 2,
    },
  },
  {
    id: "featured-hover",
    type: "circle",
    source: PROJECTS_SOURCE,
    filter: isFeatured,
    paint: {
      "circle-radius": 22,
      "circle-color": zoneColor(),
      "circle-opacity": ["case", isHovered, 0.35, 0],
    },
  },
  {
    id: FEATURED_LAYER,
    type: "symbol",
    source: PROJECTS_SOURCE,
    filter: isFeatured,
    layout: {
      "icon-image": ["concat", STAR_PREFIX, ["coalesce", ["get", "zone"], "default"]],
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
    }
  },
  {
    id: "projects-label",
    type: "symbol",
    source: PROJECTS_SOURCE,
    layout: {
      "text-field": ["get", "title"],
      "text-font": FONT_BOLD,
      "text-size": 18,
      "text-anchor": "top",
      "text-offset": [0, 1.1],
    },
    paint: { "text-color": COLORS.ink, ...textHalo(2) },
  },
];
