import Link from "next/link";
import Modal from "@/components/Modal";
import { projectMapHref } from "@/app/projects/world-map/config";
import {
  CORE_LAYERS,
  FLAIR_LAYER_COLORS,
  SKILLS,
  STACK_LAYERS,
  getProjectFlairEntries,
  type Project,
} from "@/lib/projects";

const LAYER_LABEL = Object.fromEntries(STACK_LAYERS.map((l) => [l.id, l.label]));

/**
 * A still view of what the summoned crystal shows: name, description, core
 * stack, flair and the map link. Not a full project page; the map is that.
 */
export default function CrystalDetailsModal({
  project,
  open,
  onClose,
}: {
  project: Project;
  open: boolean;
  onClose: () => void;
}) {
  const core = CORE_LAYERS.flatMap((layer) =>
    (project.stack[layer] ?? []).map((id) => ({ id, layer })),
  );
  const flair = getProjectFlairEntries(project);

  return (
    <Modal open={open} onClose={onClose} title={project.title} className="w-[min(92vw,30rem)]">
      <div className="flex flex-col gap-5 font-pixel-sans text-xl leading-none">
        <p>{project.description}</p>

        <section aria-label="Tech stack">
          <h3 className="mb-2 font-pixel-mono text-xs opacity-70">Tech stack</h3>
          <ul className="flex flex-wrap gap-2">
            {core.map(({ id, layer }) => (
              <li key={id} className="border-2 border-parchment/40 px-2 py-1" title={LAYER_LABEL[layer]}>
                {SKILLS[id].label}
              </li>
            ))}
          </ul>
        </section>

        {flair.length > 0 && (
          <section aria-label="Flair">
            <h3 className="mb-2 font-pixel-mono text-xs opacity-70">Flair</h3>
            <ul className="flex flex-wrap gap-2">
              {flair.map(({ id, layer }) => (
                <li
                  key={id}
                  data-testid="detail-flair"
                  className="flair-tag"
                  style={{ "--shard": FLAIR_LAYER_COLORS[layer] } as React.CSSProperties}
                >
                  <span className="flair-shard" aria-hidden />
                  {SKILLS[id].label}
                </li>
              ))}
            </ul>
          </section>
        )}

        <Link
          href={projectMapHref(project.id)}
          className="flex items-center justify-between border-2 border-white/40 px-4 py-3 font-pixel-mono text-sm transition hover:border-white hover:bg-white/10 focus-visible:border-white focus-visible:outline-none"
        >
          <span className="flex items-center gap-2">
            <i className="hn hn-location-pin-solid" aria-hidden />
            View on map
          </span>
          <span aria-hidden>→</span>
        </Link>
      </div>
    </Modal>
  );
}
