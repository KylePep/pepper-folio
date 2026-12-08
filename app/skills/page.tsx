"use client";

import { useState } from "react";
import {
  CORE_LAYERS,
  SKILLS,
  STACK_LAYERS,
  getFlairPalette,
  getOpenLayers,
  getProjectFlair,
  getSkillPalette,
  getSummonedProjects,
  getValidOptions,
  type CircleSlots,
  type CoreLayer,
  type Project,
  type SkillId,
} from "@/lib/projects";

const palette = getSkillPalette(); // core: language, frontend, backend, database
const flairPalette = getFlairPalette(); // styling, auth, devops, APIs, practices
const layerLabel = (l: string) => STACK_LAYERS.find((s) => s.id === l)?.label ?? l;

/* Slot positions around the circle (offset from center). */
const SLOT_POS: Record<CoreLayer, string> = {
  language: "translate(-50%, -50%) translateY(-10rem)", // top
  frontend: "translate(-50%, -50%) translateX(10rem)", // right
  backend: "translate(-50%, -50%) translateY(10rem)", // bottom
  database: "translate(-50%, -50%) translateX(-10rem)", // left
};

const ORBIT_SECONDS = 28;
const ORBIT_RADIUS = "10.5rem";

export default function SkillsPage() {
  const [slots, setSlots] = useState<CircleSlots>({});
  const [currentLayer, setCurrentLayer] = useState<CoreLayer | null>(null);
  const [dragOver, setDragOver] = useState<CoreLayer | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const openLayers = getOpenLayers(slots);
  const summoned = getSummonedProjects(slots);
  const active: Project | undefined = summoned[activeIndex % Math.max(summoned.length, 1)];
  const pulledFlair = new Set(active ? getProjectFlair(active) : []);
  const currentGroup = palette.find((g) => g.layer === currentLayer);
  const validInCurrent = currentLayer ? getValidOptions(slots, currentLayer) : new Set<SkillId>();

  function place(layer: CoreLayer, id: SkillId) {
    if (slots[layer] || !getValidOptions(slots, layer).has(id)) return;
    setSlots((prev) => ({ ...prev, [layer]: id }));
    setCurrentLayer(null); // reset palette after each placement
    setActiveIndex(0);
  }

  function clearSlot(layer: CoreLayer) {
    setSlots((prev) => ({ ...prev, [layer]: undefined }));
    setActiveIndex(0);
  }

  function reset() {
    setSlots({});
    setCurrentLayer(null);
    setActiveIndex(0);
  }

  return (
    <div className="grid grid-cols-3 grid-rows-1 h-3/5 w-full mt-14 gap-4">
      {/* keyframes for flair flying in from the left */}
      <style>{`
        @keyframes pull-in {
          from { transform: translateX(-35vw) scale(0.6); opacity: 0; }
          to   { transform: none; opacity: 1; }
        }
      `}</style>

      {/* ── LEFT: flair reservoir ──────────────────────────────────── */}
      <section className="flex flex-col gap-4 overflow-y-auto p-4">
        {flairPalette.map((group) => (
          <div key={group.layer}>
            <h3 className="mb-1 text-xs uppercase tracking-wide opacity-60">{group.label}</h3>
            <div className="flex flex-wrap gap-1.5">
              {group.skills.map((id) => {
                const pulled = pulledFlair.has(id);
                return (
                  <span
                    key={id}
                    className={`rounded-full border px-2 py-0.5 text-xs transition-all duration-500 ${pulled
                      ? "border-dashed opacity-20"
                      : "border-white/30 opacity-80"
                      }`}
                  >
                    {SKILLS[id].label}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* ── CENTER: summoning circle ───────────────────────────────── */}
      <section className="relative flex flex-col items-center justify-center gap-6">
        <div className="relative h-80 w-80">
          {/* ring */}
          <div
            className={`absolute inset-4 rounded-full border-4 transition-colors duration-700 ${active ? "border-yellow-400 shadow-[0_0_40px_rgba(250,204,21,0.35)]" : "border-white/30"
              }`}
          />

          {/* center: summoned project */}
          <div className="absolute left-1/2 top-1/2 z-10 w-32 -translate-x-1/2 -translate-y-1/2 text-center">
            {active ? (
              <div key={active.id} className="rounded-lg border border-white/30 bg-black/70 p-2">
                <h3 className="text-sm font-bold">{active.title}</h3>
                <p className="mt-1 text-[10px] leading-snug opacity-80">{active.description}</p>
                {active.liveUrl && (
                  <a href={active.liveUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[10px] underline">
                    Visit ↗
                  </a>
                )}
                {summoned.length > 1 && (
                  <div className="mt-1 flex items-center justify-center gap-2 text-xs">
                    <button onClick={() => setActiveIndex((i) => (i - 1 + summoned.length) % summoned.length)}>‹</button>
                    <span className="opacity-60">
                      {(activeIndex % summoned.length) + 1}/{summoned.length}
                    </span>
                    <button onClick={() => setActiveIndex((i) => (i + 1) % summoned.length)}>›</button>
                  </div>
                )}
              </div>
            ) : (
              <span className="text-3xl opacity-30">✦</span>
            )}
          </div>

          {/* four layer slots */}
          {CORE_LAYERS.map((layer) => {
            const id = slots[layer];
            const disabled = !id && !openLayers.includes(layer);
            return (
              <div
                key={layer}
                style={{ transform: SLOT_POS[layer] }}
                onDragOver={(e) => {
                  if (!id && !disabled) {
                    e.preventDefault();
                    setDragOver(layer);
                  }
                }}
                onDragLeave={() => setDragOver(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(null);
                  place(layer, e.dataTransfer.getData("skill") as SkillId);
                }}
                onClick={() => (id ? clearSlot(layer) : !disabled && setCurrentLayer(layer))}
                className={`absolute left-1/2 top-1/2 flex h-24 w-24 origin-top-left rotate-45 items-center justify-center rounded-full border transition-colors border-4 ${id
                  ? "cursor-pointer border-yellow-400 bg-yellow-500/80"
                  : dragOver === layer
                    ? "border-yellow-300 bg-yellow-300/40"
                    : disabled
                      ? "border-white/10 bg-white/5 opacity-40"
                      : "cursor-pointer border-white/30 bg-slate-950"
                  }`}
              >
                <span className="-rotate-45 select-none text-center text-[10px] font-semibold leading-tight">
                  {id ? SKILLS[id].label : layerLabel(layer)}
                </span>
              </div>
            );
          })}

          {/* orbiting flair, pulled in from the left */}
          {active && (
            <div
              key={active.id}
              className="pointer-events-none absolute inset-0 animate-spin"
              style={{ animationDuration: `${ORBIT_SECONDS}s` }}
            >
              {getProjectFlair(active).map((id, i, arr) => {
                const angle = (360 / arr.length) * i;
                return (
                  <div
                    key={id}
                    className="absolute left-1/2 top-1/2 z-100"
                    style={{
                      transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${ORBIT_RADIUS}) rotate(${-angle}deg)`,
                    }}
                  >
                    {/* counter-spin keeps chips upright and the fly-in direction screen-aligned */}
                    <span
                      className="block animate-spin"
                      style={{ animationDuration: `${ORBIT_SECONDS}s`, animationDirection: "reverse" }}
                    >
                      <span
                        className="block whitespace-nowrap rounded-full border border-yellow-400/60 bg-black px-2 py-0.5 text-xs"
                        style={{ animation: `pull-in 700ms ease-out ${i * 90}ms both` }}
                      >
                        {SKILLS[id].label}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {Object.values(slots).some(Boolean) && (
          <button onClick={reset} className="absolute bottom-0 text-sm opacity-70 hover:opacity-100">
            Clear circle
          </button>
        )}
      </section>

      {/* ── RIGHT: core skill palette ──────────────────────────────── */}
      <section className="flex flex-col gap-4 overflow-y-auto p-4">
        {palette.map((group) => {
          const layer = group.layer as CoreLayer;
          const chosen = slots[layer];
          const valid = getValidOptions(slots, layer);
          const open = openLayers.includes(layer);
          return (
            <div key={layer} className={`transition-opacity ${open ? "" : "opacity-60"}`}>
              <h3 className="mb-1 flex items-center gap-2 text-xs uppercase tracking-wide opacity-70">
                {group.label}
                {chosen && <span className="normal-case tracking-normal text-yellow-400">✓ {SKILLS[chosen].label}</span>}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {group.skills.map((id) => {
                  const isChosen = chosen === id;
                  const usable = !chosen && valid.has(id);
                  return (
                    <div
                      key={id}
                      draggable={usable}
                      onDragStart={(e) => e.dataTransfer.setData("skill", id)}
                      onClick={() => (isChosen ? clearSlot(layer) : usable && place(layer, id))}
                      className={`select-none rounded border px-3 py-1 text-sm transition-all ${isChosen
                        ? "cursor-pointer border-yellow-400 bg-yellow-500/80"
                        : usable
                          ? "cursor-grab border-white/30 hover:bg-white/10"
                          : "cursor-not-allowed border-white/10 opacity-25 line-through"
                        }`}
                    >
                      {SKILLS[id].label}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}