import type { Map as MapLibreMap } from "maplibre-gl";
import { COLORS, ZONE_COLORS } from "./config";

export const STAR_PREFIX = "star-";

const SIZE = 64; // drawn at 2x so it stays crisp on high-DPI screens
const PIXEL_RATIO = 2; // → shows at 32 × 32 px on the map

function drawStar(fill: string): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;

  const c = SIZE / 2;
  const outer = SIZE / 2 - 4; // leave room for the white outline
  const inner = outer * 0.45;

  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx.lineTo(c + r * Math.cos(a), c + r * Math.sin(a));
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4; // 2px on screen, same as the circles
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  return ctx.getImageData(0, 0, SIZE, SIZE);
}

/** Draws a zone-colored star when the style first asks for "star-<zone>". */
export function registerMarkerIcons(map: MapLibreMap) {
  map.setMissingStyleImageResolver((id) => {
    if (!id.startsWith(STAR_PREFIX) || map.hasImage(id)) return;
    const zone = id.slice(STAR_PREFIX.length);
    map.addImage(id, drawStar(ZONE_COLORS[zone] ?? COLORS.zoneDefault), {
      pixelRatio: PIXEL_RATIO,
    });
  });
}