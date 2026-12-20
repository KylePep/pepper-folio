"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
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

  const rowRef = useRef<HTMLDivElement>(null);
  // Set by handlers while focus is inside the row, so the layout effect below can
  // put focus back after the focused element unmounts or goes inert.
  const refocus = useRef<{ kind: "active" } | { kind: "flip"; id: string } | null>(null);
  const lastActiveId = useRef(activeId);

  function focusInRow() {
    return !!rowRef.current?.contains(document.activeElement);
  }

  function stepFocused(delta: 1 | -1) {
    if (focusInRow()) refocus.current = { kind: "active" };
    onStep(delta);
  }

  function selectFocused(index: number) {
    if (focusInRow()) refocus.current = { kind: "active" };
    onSelect(index);
  }

  function flip(id: string) {
    if (focusInRow()) refocus.current = { kind: "flip", id };
    setFlippedId((cur) => (cur === id ? null : id));
  }

  useLayoutEffect(() => {
    const pending = refocus.current;
    refocus.current = null;
    const changed = lastActiveId.current !== activeId;
    lastActiveId.current = activeId;
    const row = rowRef.current;
    if (!pending || !row) return;
    // Only restore when focus was dropped (or is still in the row), never steal it.
    const now = document.activeElement;
    if (now && now !== document.body && !row.contains(now)) return;

    let label: string | null = null;
    if (pending.kind === "active" && changed) {
      const title = projects[activeIndex]?.title;
      if (title) label = `${title}: show description`;
    } else if (pending.kind === "flip") {
      const p = projects.find((x) => x.id === pending.id);
      if (p) label = flippedId === p.id ? `Show ${p.title} name` : `${p.title}: show description`;
    }
    if (!label) return;
    Array.from(row.querySelectorAll("button"))
      .find((b) => b.getAttribute("aria-label") === label)
      ?.focus();
  });

  const { consumeSwipe, ...swipe } = useSwipe(stepFocused);
  const slots = getRowSlots(projects.length, activeIndex);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") stepFocused(-1);
    else if (e.key === "ArrowRight") stepFocused(1);
  }

  function onClickCapture(e: MouseEvent) {
    if (consumeSwipe()) {
      e.stopPropagation();
      e.preventDefault();
    }
  }

  return (
    <div
      ref={rowRef}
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
                onFlip={() => flip(project.id)}
                onActivate={() => selectFocused(slot.index)}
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
