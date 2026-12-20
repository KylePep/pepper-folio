import { SKILLS, FLAIR_LAYER_COLORS, getProjectFlairEntries, type Project } from "@/lib/projects";
import { ORBIT_SECONDS } from "./Circle";
import { flairOffsets } from "./crystals/rowLayout";

/** Flair tags that fly in and orbit the summoned crystal on an oval. `paused` holds them where they are. */
export default function FlairOrbit({ project, paused = false }: { project: Project; paused?: boolean }) {
  const entries = getProjectFlairEntries(project);
  const offsets = flairOffsets(entries.length);

  return (
    <div
      data-testid="flair-orbit"
      className={`pointer-events-none absolute inset-0 ${paused ? "flair-paused" : ""}`}
    >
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
            className="flair-tag flair-pull-in"
            style={{ "--shard": FLAIR_LAYER_COLORS[layer], animationDelay: `${i * 90}ms` } as React.CSSProperties}
          >
            <span className="flair-shard" aria-hidden />
            {SKILLS[id].label}
          </span>
        </div>
      ))}
    </div>
  );
}
