// Shared by WorldMap (map styling) and MapLegend (the key), so the colors only live in one place.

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
} as const;

export const ZONE_NAMES = {
  citadel: "Mainline Keep",
  market: "Merge Harbor",
  workshop: "The Build Foundry",
  wilds: "Debugmire",
  unexplored: "Unexplored",
} as const;

export type ZoneId = keyof typeof ZONE_NAMES;