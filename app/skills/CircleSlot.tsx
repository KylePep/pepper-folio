import { useState } from "react";
import { SKILLS, STACK_LAYERS, type CoreLayer, type SkillId } from "@/lib/projects";
import { SKILL_DRAG_KEY, SLOT_DIR, slotTransform } from "./Circle";

const layerLabel = (l: string) => STACK_LAYERS.find((s) => s.id === l)?.label ?? l;

type Props = {
  layer: CoreLayer;
  skill?: SkillId;
  disabled: boolean;
  focused: boolean;
  onDropSkill: (id: SkillId) => void;
  onClear: () => void;
  onSelect: () => void;
};

export default function CircleSlot({ layer, skill, disabled, focused, onDropSkill, onClear, onSelect }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const acceptsDrop = !skill && !disabled;

  const tone = skill
    ? "cursor-pointer border-yellow-400 bg-yellow-500/80"
    : dragOver
      ? "border-yellow-300 bg-yellow-300/40"
      : disabled
        ? "border-white/10 bg-white/5 opacity-40"
        : focused
          ? "cursor-pointer border-yellow-200/70 bg-slate-950"
          : "cursor-pointer border-white/30 bg-slate-950";

  return (
    <div
      style={{ transform: slotTransform(SLOT_DIR[layer]) }}
      onDragOver={(e) => {
        if (!acceptsDrop) return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        onDropSkill(e.dataTransfer.getData(SKILL_DRAG_KEY) as SkillId);
      }}
      onClick={() => (skill ? onClear() : !disabled && onSelect())}
      className={`absolute left-1/2 top-1/2 flex size-(--slot-size) origin-top-left rotate-45 items-center justify-center rounded-full border-4 transition-colors overflow-hidden ${tone}`}
    >
      <span className="-rotate-45 select-none px-0.5 text-center text-[min(9px,calc(var(--slot-size)*0.16))] font-semibold leading-tight md:text-[10px]">
        {skill ? (
          <img src={SKILLS[skill].icon} alt={SKILLS[skill].label} className="w-full h-full rounded-full" />
        ) : (
          layerLabel(layer)
        )}
      </span>
    </div>
  );
}