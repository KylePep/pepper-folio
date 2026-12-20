import { SKILLS, FLAIR_LAYER_COLORS, getProjectFlairEntries, type Project } from "@/lib/projects";
import { ORBIT_SECONDS } from "./Circle";
import { flairOffsets } from "./crystals/rowLayout";

/** Flair tags that fly in and orbit the summoned crystal on an oval. */
export default function FlairOrbit({ project }: { project: Project }) {
  const entries = getProjectFlairEntries(project);
  const offsets = flairOffsets(entries.length);

  return (
    <div className="pointer-events-none absolute inset-0">
      {entries.map(({ id, layer }, i) => (
        <div
          key={id}
          className="flair-orbit absolute top-0 left-0 z-100"
          style={
            {
              "--start": `${offsets[i]}%`,
              animationDuration: `${ORBIT_SECONDS}s`,
            } as React.CSSProperties
          }
        >
          <span
            data-testid="flair-tag"
            className="flair-tag"
            style={{ "--shard": FLAIR_LAYER_COLORS[layer as keyof typeof FLAIR_LAYER_COLORS], animation: `pull-in 700ms ease-out ${i * 90}ms both` } as React.CSSProperties}
          >
            <span className="flair-shard" aria-hidden />
            {SKILLS[id].label}
          </span>
        </div>
      ))}
    </div>
  );
}
