import { useEffect, useId, useRef, useState } from "react";
import Collectible from "@/components/collectibles/Collectible";
import {
  SKILLS,
  getOpenLayers,
  getProjectsUsingSkill,
  getSkillPalette,
  getValidOptions,
  type CircleSlots,
  type CoreLayer,
  type SkillId,
} from "@/lib/projects";
import { SKILL_DRAG_KEY } from "../Circle";
import SpellBook, { type BookTab } from "./SpellBook";

export const USED_IN_LIMIT = 4;

const palette = getSkillPalette(); // core: language, frontend, backend, database

type Props = {
  slots: CircleSlots;
  openLayers: CoreLayer[];
  focusedLayer: CoreLayer | null;
  onPlace: (layer: CoreLayer, id: SkillId) => void;
  onClear: (layer: CoreLayer) => void;
  onFocusLayer: (layer: CoreLayer) => void;
};

type RowState = "chosen" | "usable" | "blocked";
type Selection = { layer: CoreLayer; id: SkillId } | null;

const ROW_TONE: Record<RowState, string> = {
  chosen: "cursor-pointer bg-[#e3d2a2] font-bold",
  usable: "cursor-grab hover:bg-[#e9dcb8]",
  blocked: "cursor-not-allowed opacity-40",
};

/** The core-skills spellbook: one spread per layer, skills on the left, the selected skill's page on the right. */
export default function CoreBook({ slots, openLayers, focusedLayer, onPlace, onClear, onFocusLayer }: Props) {
  const noteId = useId();
  const activeIndex = Math.max(0, palette.findIndex((g) => g.layer === focusedLayer));
  const group = palette[activeIndex];
  const layer = group.layer as CoreLayer;
  const chosen = slots[layer];
  const open = openLayers.includes(layer);
  const valid = getValidOptions(slots, layer);

  const stateOf = (id: SkillId): RowState =>
    chosen === id ? "chosen" : !chosen && open && valid.has(id) ? "usable" : "blocked";

  // Selection resets whenever the layer changes (adjusted during render, not in an effect).
  const [selection, setSelection] = useState<Selection>(null);
  if (selection && selection.layer !== layer) setSelection(null);
  // A change to the layer's chosen skill (drag, place, remove) drops the explicit selection so the default shows.
  const [prevChosen, setPrevChosen] = useState(chosen);
  if (prevChosen !== chosen) {
    setPrevChosen(chosen);
    if (selection) setSelection(null);
  }
  const defaultId = chosen ?? group.skills.find((id) => stateOf(id) === "usable") ?? group.skills[0];
  const selectedId =
    selection && selection.layer === layer && group.skills.includes(selection.id) ? selection.id : defaultId;

  const tabs: BookTab[] = palette.map((g) => {
    const filled = !!slots[g.layer as CoreLayer];
    return {
      key: g.layer,
      label: g.label,
      done: filled,
      muted: !openLayers.includes(g.layer as CoreLayer) && !filled,
    };
  });

  const left = (
    <div className="flex h-full flex-col">
      <h3 className="mb-1 font-pixel-mono text-[8px] uppercase tracking-wide opacity-70">{group.label}</h3>
      <ul className="flex flex-col gap-0.5">
        {group.skills.map((id) => {
          const state = stateOf(id);
          const selected = id === selectedId;
          return (
            <li key={id}>
              <button
                type="button"
                draggable={state === "usable"}
                onDragStart={(e) => e.dataTransfer.setData(SKILL_DRAG_KEY, id)}
                onClick={() => setSelection({ layer, id })}
                aria-pressed={selected}
                className={`flex w-full select-none items-center gap-1.5 px-1 py-0.5 text-left text-base leading-tight md:text-lg ${ROW_TONE[state]} ${
                  selected ? "outline outline-2 -outline-offset-2 outline-[#3f3222]" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={SKILLS[id].icon} alt="" className="h-5 w-5 shrink-0 [image-rendering:pixelated]" />
                <span className="min-w-0 flex-1 break-words">{SKILLS[id].label}</span>
                {state === "chosen" && <span aria-hidden>✓</span>}
                {state === "chosen" && <span className="sr-only">, in circle</span>}
                {state === "blocked" && <span className="sr-only">, not available</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {layer === "frontend" && (
        <div className="mt-auto flex justify-start">
          <Collectible id="leather" size={28} />
        </div>
      )}
    </div>
  );

  const selectedState = stateOf(selectedId);

  // Place turns to the next category that still needs a skill (drag and row clicks do not).
  const refocusTab = useRef(false);
  useEffect(() => {
    if (!refocusTab.current) return;
    refocusTab.current = false;
    document.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
  }, [activeIndex]);
  const handlePlace = () => {
    onPlace(layer, selectedId);
    const open = new Set(getOpenLayers({ ...slots, [layer]: selectedId }));
    for (let step = 1; step < palette.length; step++) {
      const next = palette[(activeIndex + step) % palette.length].layer as CoreLayer;
      if (open.has(next)) {
        refocusTab.current = true;
        onFocusLayer(next);
        return;
      }
    }
  };
  const used = getProjectsUsingSkill(selectedId);
  const shown = used.slice(0, USED_IN_LIMIT).map((p) => p.title);
  const more = used.length - shown.length;

  const right = (
    <div className="flex h-full flex-col gap-1.5">
      <h3 className="shrink-0 font-pixel-mono text-[9px] leading-snug md:text-[10px]">{SKILLS[selectedId].label}</h3>
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden">
        <p className="text-base leading-tight md:text-lg">{SKILLS[selectedId].description}</p>
        {used.length > 0 && (
          <p className="line-clamp-3 text-base leading-tight opacity-80 md:line-clamp-5">
            Used in {shown.join(", ")}
            {more > 0 ? `, +${more} more` : ""}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col gap-1">
        {/* One button for both actions so focus survives Place <-> Remove. */}
        <button
          type="button"
          disabled={selectedState === "blocked"}
          aria-describedby={selectedState === "blocked" ? noteId : undefined}
          onClick={() => (selectedState === "chosen" ? onClear(layer) : handlePlace())}
          className="bg-[#1b1626] px-2 py-1 font-pixel-mono text-[8px] uppercase text-[#f4ecd8] disabled:opacity-40"
        >
          {selectedState === "chosen" ? "Remove from circle" : "Place in circle"}
        </button>
        {selectedState === "blocked" && (
          <span id={noteId} className="text-sm leading-tight opacity-70">Not available with the current circle</span>
        )}
      </div>
    </div>
  );

  return (
    <SpellBook
      title="Core skills"
      tabs={tabs}
      activeTab={activeIndex}
      onTabChange={(i) => onFocusLayer(palette[i].layer as CoreLayer)}
      turnIndex={activeIndex}
      left={left}
      right={right}
    />
  );
}
