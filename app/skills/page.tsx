"use client";

import CoreSkillsBook from "./CoreSkillsBook";
import FlairBook from "./FlairBook";
import SummoningCircle from "./SummoningCircle";
import { useSkillCircle } from "./useSkillCircle";

export default function SkillsPage() {
  const circle = useSkillCircle();

  return (
    <div className="h-full w-full mt-18 md:mt-14 relative bg-[url('/wood_texture.jpg')] bg-repeat bg-size-[auto_100px] before:absolute before:inset-0 before:bg-radial before:from-transparent before:to-black/80 -z-10">
      <div className="relative z-10 grid grid-cols-1 grid-rows-2 w-full h-3/4 pt-14 md:pt-0 md:grid-cols-2 md:grid-rows-1">
        {/* ── summoning circle ── */}
        <section className="relative flex flex-col items-center justify-center gap-2 py-6 md:py-0">
          <SummoningCircle
            slots={circle.slots}
            openLayers={circle.openLayers}
            focusedLayer={circle.focusedLayer}
            active={circle.active}
            activePosition={circle.activePosition}
            summonedCount={circle.summonedCount}
            onPlace={circle.place}
            onClearSlot={circle.clearSlot}
            onFocusLayer={circle.focusLayer}
            onCycle={circle.cycle}
          />

          {/* in normal flow (not absolute) so it never collides with orbiting chips; invisible keeps layout stable */}
          <button
            onClick={circle.reset}
            className={`mt-6 text-sm font-pixel-mono opacity-70 hover:opacity-100 ${circle.hasAnySlot ? "" : "invisible"}`}
          >
            Clear circle
          </button>
        </section>

        <div className="flex flex-col">
          {/* ── core skill palette ── */}
          <section className="flex min-h-0 h-full flex-col md:py-4">
            <CoreSkillsBook
              slots={circle.slots}
              openLayers={circle.openLayers}
              focusedLayer={circle.focusedLayer}
              onPlace={circle.place}
              onClear={circle.clearSlot}
              onFocusLayer={circle.focusLayer}
            />
          </section>

          {/* ── flair reservoir ── */}
          <section className="flex min-h-0 h-full flex-col md:py-4">
            <FlairBook active={circle.active} />
          </section>


        </div>
      </div>
    </div>
  );
}
