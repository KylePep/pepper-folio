import type { CrystalPalette } from "@/lib/color";

const H = 115.47;
const CX = 50;
const CY = H / 2;
const ANGLES = [90, 30, -30, -90, -150, 150];

function hexPoints(r: number): [number, number][] {
  return ANGLES.map((d) => [
    CX + r * Math.cos((d * Math.PI) / 180),
    CY - r * Math.sin((d * Math.PI) / 180),
  ]);
}

const OUTER = hexPoints(57.7);
const INNER = hexPoints(40);

const poly = (pts: [number, number][]) =>
  pts.map((p) => p.map((v) => v.toFixed(2)).join(",")).join(" ");

export default function CrystalGem({
  palette,
  side,
}: {
  palette: CrystalPalette;
  side: "front" | "back";
}) {
  const back = side === "back";
  return (
    <svg
      viewBox={`0 0 100 ${H}`}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full overflow-visible"
      style={{ filter: `drop-shadow(0 0 8px ${palette.face})` }}
    >
      {OUTER.map((p, i) => {
        const j = (i + 1) % 6;
        return (
          <polygon
            key={i}
            points={poly([p, OUTER[j], INNER[j], INNER[i]])}
            fill={(back ? palette.backBevels : palette.bevels)[i]}
          />
        );
      })}
      <polygon
        points={poly(INNER)}
        fill={back ? palette.backFace : palette.face}
      />
      <g
        stroke={palette.edge}
        strokeOpacity={back ? 0.35 : 1}
        strokeWidth={1.6}
        fill="none"
        strokeLinejoin="miter"
      >
        <polygon points={poly(OUTER)} />
        <polygon points={poly(INNER)} />
        {OUTER.map((p, i) => (
          <line key={i} x1={p[0]} y1={p[1]} x2={INNER[i][0]} y2={INNER[i][1]} />
        ))}
      </g>
    </svg>
  );
}
