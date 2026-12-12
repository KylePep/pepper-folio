import { SKILLS, getProjectFlair, type Project } from "@/lib/projects";
import { ORBIT_SECONDS } from "./Circle";

/** Flair chips that fly in and orbit the summoned project. */
export default function FlairOrbit({ project }: { project: Project }) {
  const flair = getProjectFlair(project);

  return (
    <div className="pointer-events-none absolute inset-0 animate-spin" style={{ animationDuration: `${ORBIT_SECONDS}s` }}>
      {flair.map((id, i) => {
        const angle = (360 / flair.length) * i;
        return (
          <div
            key={id}
            className="absolute left-1/2 top-1/2 z-100"
            style={{
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(calc(-1 * var(--orbit-r))) rotate(${-angle}deg)`,
            }}
          >
            {/* counter-spin keeps chips upright and the fly-in direction screen-aligned */}
            <span className="block animate-spin" style={{ animationDuration: `${ORBIT_SECONDS}s`, animationDirection: "reverse" }}>
              <span
                className="block whitespace-nowrap rounded-full border border-yellow-400/60 bg-black px-2 py-0.5 text-[10px] md:text-xs"
                style={{ animation: `pull-in 700ms ease-out ${i * 90}ms both` }}
              >
                {SKILLS[id].label}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}