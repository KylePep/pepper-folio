import { SKILLS, getSkillPalette, getValidOptions, type CircleSlots, type CoreLayer, type SkillId } from "@/lib/projects";
import type { ReactNode } from "react";
import Collectible from "@/components/collectibles/Collectible";
import Book, { type BookPage } from "./Book";
import { SKILL_DRAG_KEY } from "./Circle";

const palette = getSkillPalette(); // core: language, frontend, backend, database

type Props = {
  slots: CircleSlots;
  openLayers: CoreLayer[];
  focusedLayer: CoreLayer | null;
  onPlace: (layer: CoreLayer, id: SkillId) => void;
  onClear: (layer: CoreLayer) => void;
  onFocusLayer: (layer: CoreLayer) => void;
};

/** The right-hand book: one page per core layer, chips can be clicked or dragged onto the circle. */
export default function CoreSkillsBook({ slots, openLayers, focusedLayer, onPlace, onClear, onFocusLayer }: Props) {
  const pages: BookPage[] = palette.map((group) => {
    const layer = group.layer as CoreLayer;
    const chosen = slots[layer];
    const open = openLayers.includes(layer);
    return {
      key: layer,
      label: group.label,
      done: !!chosen,
      muted: !open && !chosen,
      content: (
        <CoreSkillPage
          label={group.label}
          skills={group.skills}
          chosen={chosen}
          open={open}
          valid={getValidOptions(slots, layer)}
          onPlace={(id) => onPlace(layer, id)}
          onClear={() => onClear(layer)}
          extra={layer === "frontend" ? <Collectible id="leather" size={40} className="self-center" /> : undefined}
        />
      ),
    };
  });

  const page = Math.max(0, palette.findIndex((g) => g.layer === focusedLayer));

  return (
    <Book
      title="Core skills"
      pages={pages}
      page={page}
      onPageChange={(i) => onFocusLayer(palette[i].layer as CoreLayer)}
    />
  );
}

function CoreSkillPage({
  label,
  skills,
  chosen,
  open,
  valid,
  onPlace,
  onClear,
  extra,
}: {
  label: string;
  skills: readonly SkillId[];
  chosen?: SkillId;
  open: boolean;
  valid: ReadonlySet<SkillId>;
  onPlace: (id: SkillId) => void;
  onClear: () => void;
  /** Rendered after the chips, e.g. a hidden collectible. */
  extra?: ReactNode;
}) {
  return (
    <>
      <h3 className="mb-2 flex items-center gap-2 text-[10px] md:text-xs uppercase tracking-wide opacity-70">
        {label}
        {chosen ? (
          <span className="normal-case tracking-normal text-yellow-400">✓ {SKILLS[chosen].label}</span>
        ) : !open ? (
          <span className="normal-case tracking-normal opacity-60">· locked</span>
        ) : null}
      </h3>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((id) => (
          <SkillChip
            key={id}
            id={id}
            state={chosen === id ? "chosen" : !chosen && valid.has(id) ? "usable" : "blocked"}
            onPlace={() => onPlace(id)}
            onClear={onClear}
          />
        ))}
        {extra}
      </div>
    </>
  );
}

type ChipState = "chosen" | "usable" | "blocked";

const CHIP_TONE: Record<ChipState, string> = {
  chosen: "cursor-pointer border-yellow-400 bg-yellow-500/80",
  usable: "cursor-grab border-white/30 hover:bg-white/10",
  blocked: "cursor-not-allowed border-white/10 opacity-25 line-through",
};

function SkillChip({ id, state, onPlace, onClear }: { id: SkillId; state: ChipState; onPlace: () => void; onClear: () => void }) {
  const usable = state === "usable";
  return (
    <div
      draggable={usable}
      onDragStart={(e) => e.dataTransfer.setData(SKILL_DRAG_KEY, id)}
      onClick={() => (state === "chosen" ? onClear() : usable && onPlace())}
      className={`select-none rounded border px-3 py-1 text-xs md:text-sm text-center transition-all ${CHIP_TONE[state]}`}
    >
      <img src={SKILLS[id].icon} alt="" className="w-8 h-8 md:w-16 md:h-16" />
      {SKILLS[id].label}
    </div>
  );
}