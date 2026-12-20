import type { CSSProperties } from "react";
import { CORE_LAYERS, type CircleSlots, type CoreLayer, type SkillId } from "@/lib/projects";
import { CIRCLE_SIZE, GLOW_BORDER, IDLE_BORDER, circleVars } from "./Circle";
import CircleSlot from "./CircleSlot";

type Props = {
  slots: CircleSlots;
  openLayers: CoreLayer[];
  focusedLayer: CoreLayer | null;
  summoned: boolean;
  hasAnySlot: boolean;
  onPlace: (layer: CoreLayer, id: SkillId) => void;
  onClearSlot: (layer: CoreLayer) => void;
  onFocusLayer: (layer: CoreLayer) => void;
  onReset: () => void;
};

/*
 * The top-right slot's centre sits at (slot-r / √2) right and up from the circle
 * centre, with radius slot-size / 2. The ✕ box's bottom-left corner goes diagonally
 * outward from that slot's edge (+ a 4px gap), so the whole 44px box is outside it.
 */
const CLEAR_OFFSET =
  "calc((var(--slot-r) + var(--slot-size) / 2) * 0.7071 + 4px)";
const CLEAR_BUTTON_POS: CSSProperties = {
  left: `calc(50% + ${CLEAR_OFFSET})`,
  bottom: `calc(50% + ${CLEAR_OFFSET})`,
};

export default function SummoningCircle({
  slots,
  openLayers,
  focusedLayer,
  summoned,
  hasAnySlot,
  onPlace,
  onClearSlot,
  onFocusLayer,
  onReset,
}: Props) {
  const border = summoned ? GLOW_BORDER : IDLE_BORDER;

  return (
    <div className={`relative size-(--circle) ${CIRCLE_SIZE}`} style={circleVars}>
      {/* dims while crystals are showing; slots stay clickable */}
      <div className={`absolute inset-0 ${summoned ? "crystal-backdrop" : ""}`}>
        {/* two rotated squares */}
        {[0, 45].map((deg) => (
          <div
            key={deg}
            className={`absolute top-1/2 left-1/2 size-(--square) -translate-x-1/2 -translate-y-1/2 border-2 transition-colors duration-700 ${border}`}
            style={{ rotate: `${deg}deg` }}
          />
        ))}

        {/* ring */}
        <div
          className={`absolute inset-[6%] rounded-full border-4 transition-colors duration-700 top-1/2 left-1/2 size-(--circle) -translate-x-1/2 -translate-y-1/2 ${border}`}
        />

        {/* four layer slots */}
        {CORE_LAYERS.map((layer) => {
          const skill = slots[layer];
          return (
            <CircleSlot
              key={layer}
              layer={layer}
              skill={skill}
              disabled={!skill && !openLayers.includes(layer)}
              focused={focusedLayer === layer}
              onDropSkill={(id) => onPlace(layer, id)}
              onClear={() => onClearSlot(layer)}
              onSelect={() => onFocusLayer(layer)}
            />
          );
        })}
      </div>

      {!summoned && (
        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-center">
          <span className="text-3xl opacity-30">✦</span>
        </div>
      )}

      {hasAnySlot && (
        <button
          type="button"
          onClick={onReset}
          aria-label="Clear the circle"
          className="absolute z-20 flex size-11 items-center justify-center border-2 border-parchment bg-plum font-pixel-mono text-sm text-parchment hover:brightness-125 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-parchment"
          style={CLEAR_BUTTON_POS}
        >
          ✕
        </button>
      )}
    </div>
  );
}
