import { CORE_LAYERS, type CircleSlots, type CoreLayer, type Project, type SkillId } from "@/lib/projects";
import { CIRCLE_SIZE, GLOW_BORDER, IDLE_BORDER, circleVars } from "./Circle";
import CircleSlot from "./CircleSlot";
import FlairOrbit from "./FlairOrbit";
import SummonedCard from "./SummonedCard";

type Props = {
  slots: CircleSlots;
  openLayers: CoreLayer[];
  focusedLayer: CoreLayer | null;
  active?: Project;
  activePosition: number;
  summonedCount: number;
  onPlace: (layer: CoreLayer, id: SkillId) => void;
  onClearSlot: (layer: CoreLayer) => void;
  onFocusLayer: (layer: CoreLayer) => void;
  onCycle: (step: 1 | -1) => void;
};

export default function SummoningCircle({
  slots,
  openLayers,
  focusedLayer,
  active,
  activePosition,
  summonedCount,
  onPlace,
  onClearSlot,
  onFocusLayer,
  onCycle,
}: Props) {
  const border = active ? GLOW_BORDER : IDLE_BORDER;

  return (
    <div className={`relative size-(--circle) ${CIRCLE_SIZE}`} style={circleVars}>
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

      {/* center: summoned project */}
      <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-center">
        {active ? (
          <SummonedCard key={active.id} project={active} position={activePosition} count={summonedCount} onCycle={onCycle} />
        ) : (
          <span className="text-3xl opacity-30">✦</span>
        )}
      </div>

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

      {/* orbiting flair; keyed so the pull-in animation replays per project */}
      {active && <FlairOrbit key={active.id} project={active} />}
    </div>
  );
}
