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

/** Index of the active project in `summoned`, or the middle one when it is gone or unset. */
export function pickActiveIndex(summoned: Project[], activeId: string | null): number {
  const i = summoned.findIndex((p) => p.id === activeId);
  return i < 0 ? Math.max(0, Math.floor((summoned.length - 1) / 2)) : i;
}

/** All the state and rules for the summoning circle, with no markup. */
export function useSkillCircle() {
  const [slots, setSlots] = useState<CircleSlots>({});
  const [currentLayer, setCurrentLayer] = useState<CoreLayer | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const openLayers = getOpenLayers(slots);
  const summoned = getSummonedProjects(slots);
  const activeIndex = pickActiveIndex(summoned, activeId);
  const active: Project | undefined = summoned[activeIndex];

  // The core book follows the layer the user is working on (clicked slot / tab),
  // falling back to the first layer that can still be filled.
  const focusedLayer = currentLayer ?? openLayers.find((l) => !slots[l]) ?? null;

  // Keep activeId in sync with what is shown, so a project that leaves the
  // summoned set can't silently become active again when it returns.
  function dropStaleActive(nextSlots: CircleSlots) {
    if (!getSummonedProjects(nextSlots).some((p) => p.id === activeId)) setActiveId(null);
  }

  function place(layer: CoreLayer, id: SkillId) {
    if (slots[layer] || !getValidOptions(slots, layer).has(id)) return;
    const next = { ...slots, [layer]: id };
    setSlots(next);
    dropStaleActive(next);
    // turn the book to the next layer that still needs filling
    setCurrentLayer(getOpenLayers(next).find((l) => !next[l]) ?? null);
  }

  function clearSlot(layer: CoreLayer) {
    dropStaleActive({ ...slots, [layer]: undefined });
    setSlots((prev) => ({ ...prev, [layer]: undefined }));
    setCurrentLayer(layer);
  }

  function reset() {
    setSlots({});
    setCurrentLayer(null);
    setActiveId(null);
  }

  function select(index: number) {
    const target = summoned[Math.min(Math.max(index, 0), summoned.length - 1)];
    if (target) setActiveId(target.id);
  }

  function step(delta: 1 | -1) {
    select(activeIndex + delta);
  }

  return {
    slots,
    openLayers,
    focusedLayer,
    focusLayer: setCurrentLayer,
    summoned,
    active,
    activeIndex,
    hasAnySlot: Object.values(slots).some(Boolean),
    place,
    clearSlot,
    reset,
    select,
    step,
  };
}
