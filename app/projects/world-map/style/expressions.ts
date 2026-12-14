import type { ExpressionSpecification } from "maplibre-gl";
import {
  BIOME_COLORS,
  COLORS,
  START_SLUG,
  ZONE_COLORS,
  ZONE_NAMES,
} from "../config";

/** Builds a ["match", input, k1, v1, k2, v2, ..., fallback] expression from a lookup table. */
function matchTable<K extends string | number>(
  input: ExpressionSpecification,
  table: Record<K, string>,
  fallback: string,
): ExpressionSpecification {
  // Object keys are always strings; convert back when matching against a number.
  const numeric = input[0] === "to-number";
  const pairs = Object.entries(table).flatMap(([k, v]) => [numeric ? Number(k) : k, v]);
  return ["match", input, ...pairs, fallback] as ExpressionSpecification;
}

export const isFeatured: ExpressionSpecification = ["boolean", ["get", "featured"], false];

export const zoneColor = (): ExpressionSpecification =>
  matchTable(["get", "zone"], ZONE_COLORS, COLORS.zoneDefault);

export const zoneLabel = (): ExpressionSpecification =>
  matchTable(["get", "zone"], ZONE_NAMES, "");

export const biomeColor = (): ExpressionSpecification =>
  matchTable(["to-number", ["get", "biome"]], BIOME_COLORS, COLORS.land);

export const isStart: ExpressionSpecification = ["==", ["get", "slug"], START_SLUG];
export const isPath: ExpressionSpecification = ["==", ["get", "type"], "path"];
export const isHovered: ExpressionSpecification = [
  "boolean",
  ["feature-state", "hover"],
  false,
];
