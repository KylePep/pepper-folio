"use client";

import { useState, type KeyboardEvent, type MouseEvent } from "react";
import type { Project } from "@/lib/projects";
import Crystal from "./Crystal";
import { getRowSlots } from "./rowLayout";
import { useSwipe } from "./useSwipe";

type Props = {
  projects: Project[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onStep: (delta: 1 | -1) => void;
};

const ACTIVE_WIDTH = "min(40cqw, 220px)";

export default function CrystalRow({ projects, activeIndex, onSelect, onStep }: Props) {
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const activeId = projects[activeIndex]?.id ?? null;
  const [prevActiveId, setPrevActiveId] = useState(activeId);
  // Adjust state during render: a new active project always shows its front.
  if (prevActiveId !== activeId) {
    setPrevActiveId(activeId);
    setFlippedId(null);
  }

  const { consumeSwipe, ...swipe } = useSwipe(onStep);
  const slots = getRowSlots(projects.length, activeIndex);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") onStep(-1);
    else if (e.key === "ArrowRight") onStep(1);
  }

  function onClickCapture(e: MouseEvent) {
    if (consumeSwipe()) {
      e.stopPropagation();
      e.preventDefault();
    }
  }

  return (
    <div
      data-testid="crystal-row"
      onKeyDown={onKeyDown}
      onClickCapture={onClickCapture}
      {...swipe}
      className="pointer-events-none flex w-full flex-col items-center gap-3"
      style={{ containerType: "inline-size" }}
    >
      <div
        className="crystal-summon relative w-full"
        style={{ height: `calc(${ACTIVE_WIDTH} * 1.1547)` }}
      >
        {slots.map((slot) => {
          if (!slot.visible) return null;
          const project = projects[slot.index];
          const active = slot.index === activeIndex;
          return (
            <div
              key={project.id}
              className="crystal-slide pointer-events-auto absolute top-0 left-1/2"
              style={{
                width: ACTIVE_WIDTH,
                marginLeft: `calc(${ACTIVE_WIDTH} / -2)`,
                transform: `translateX(calc(${slot.x} * ${ACTIVE_WIDTH})) scale(${slot.scale})`,
                zIndex: 10 - slot.distance,
              }}
            >
              <Crystal
                project={project}
                active={active}
                flipped={flippedId === project.id && active}
                position={slot.index}
                count={projects.length}
                onFlip={() => setFlippedId((id) => (id === project.id ? null : project.id))}
                onActivate={() => onSelect(slot.index)}
              />
            </div>
          );
        })}
      </div>

      {projects.length > 1 && (
        <div className="flex gap-2" aria-hidden>
          {projects.map((p, i) => (
            <span
              key={p.id}
              data-testid="pip"
              className="pointer-events-auto size-2 bg-parchment"
              style={{ opacity: i === activeIndex ? 1 : 0.35 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
