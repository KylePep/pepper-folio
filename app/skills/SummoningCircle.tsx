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
          className="absolute -top-3 -right-3 z-20 flex size-11 items-center justify-center border-2 border-parchment bg-plum font-pixel-mono text-sm text-parchment hover:brightness-125 active:scale-90"
        >
          ✕
        </button>
      )}
    </div>
  );
}
