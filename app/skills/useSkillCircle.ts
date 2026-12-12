import { useState } from "react";
import {
  getOpenLayers,
  getSummonedProjects,
  getValidOptions,
  type CircleSlots,
  type CoreLayer,
  type Project,
  type SkillId,
} from "@/lib/projects";

/** All the state and rules for the summoning circle, with no markup. */
export function useSkillCircle() {
  const [slots, setSlots] = useState<CircleSlots>({});
  const [currentLayer, setCurrentLayer] = useState<CoreLayer | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const openLayers = getOpenLayers(slots);
  const summoned = getSummonedProjects(slots);
  const activePosition = summoned.length ? activeIndex % summoned.length : 0;
  const active: Project | undefined = summoned[activePosition];

  // The core book follows the layer the user is working on (clicked slot / tab),
  // falling back to the first layer that can still be filled.
  const focusedLayer = currentLayer ?? openLayers.find((l) => !slots[l]) ?? null;

  function place(layer: CoreLayer, id: SkillId) {
    if (slots[layer] || !getValidOptions(slots, layer).has(id)) return;
    const next = { ...slots, [layer]: id };
    setSlots(next);
    // turn the book to the next layer that still needs filling
    setCurrentLayer(getOpenLayers(next).find((l) => !next[l]) ?? null);
    setActiveIndex(0);
  }

  function clearSlot(layer: CoreLayer) {
    setSlots((prev) => ({ ...prev, [layer]: undefined }));
    setCurrentLayer(layer);
    setActiveIndex(0);
  }

  function reset() {
    setSlots({});
    setCurrentLayer(null);
    setActiveIndex(0);
  }

  function cycle(step: 1 | -1) {
    if (!summoned.length) return;
    setActiveIndex((i) => (i + step + summoned.length) % summoned.length);
  }

  return {
    slots,
    openLayers,
    focusedLayer,
    focusLayer: setCurrentLayer,
    summonedCount: summoned.length,
    active,
    activePosition,
    hasAnySlot: Object.values(slots).some(Boolean),
    place,
    clearSlot,
    reset,
    cycle,
  };
}
