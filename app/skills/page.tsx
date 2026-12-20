"use client";

import { useRef, useState } from "react";
import CoreSkillsBook from "./CoreSkillsBook";
import FlairBook from "./FlairBook";
import CrystalRow from "./crystals/CrystalRow";
import FlairOrbit from "./FlairOrbit";
import SummoningCircle from "./SummoningCircle";
import { useSkillCircle } from "./useSkillCircle";
import TitleScreen from "@/components/TitleScreen";
import CrystalDetailsModal from "./crystals/CrystalDetailsModal";

export default function SkillsPage() {
  const circle = useSkillCircle();
  const [displayBook, setDisplayBook] = useState("core");
  // Pause button: freezes the flair orbit and shows the active crystal's details
  const [detailsOpen, setDetailsOpen] = useState(false);

  const coreBookRef = useRef<HTMLElement>(null);

  // The clear button unmounts itself on reset; park focus on the core book's first tab.
  const handleReset = () => {
    coreBookRef.current?.querySelector<HTMLElement>('[role="tab"]')?.focus();
    circle.reset();
  };

  const handleToggleBook = () => {
    setDisplayBook((prev) => (prev === "core" ? "flair" : "core"));
  };

  return (
    <TitleScreen
      id="skills"
      title="The Summoning Circle"
      subtitle="Skills & Abilities"
      accent="#65d3ff"
      helpButtonClassName="top-4 left-4"
      description={
        <>
          <p>Open the Core Skills book and place skills into the rings of the circle.</p>
          <p>Fill the circle to summon my full kit and see the flair that comes with it.</p>
        </>
      }
      controls={[
        { keys: ["Click"], action: "Place a skill" },
        { keys: ["Click"], action: "Focus a ring" },
        { keys: ["Swipe", "← →"], action: "Move between crystals" },
        { keys: ["Tap"], action: "Flip a crystal" },
        { keys: ["Pause"], action: "Stop the flair and see details" },
      ]}
      startLabel="Begin the Ritual"
    >
      <div className="h-full w-full relative bg-[url('/wood_texture.jpg')] bg-repeat bg-size-[auto_100px] before:absolute before:inset-0 before:bg-radial before:from-transparent before:to-black/80 ">
        <div className="relative z-10 grid grid-cols-1 grid-rows-2 h-5/6 w-full md:h-3/4 pt-14 md:pt-0 md:grid-cols-2 md:grid-rows-1">
          {/* ── summoning circle ── */}
          <section style={{ containerType: "inline-size" }} className="relative flex flex-col items-center justify-center gap-2 py-6 md:py-0">
            <SummoningCircle
              slots={circle.slots}
              openLayers={circle.openLayers}
              focusedLayer={circle.focusedLayer}
              summoned={circle.summoned.length > 0}
              onPlace={circle.place}
              onClearSlot={circle.clearSlot}
              onFocusLayer={circle.focusLayer}
            />

            {/* crystals and flairs, centred over the circle; only the crystals take taps */}
            {circle.summoned.length > 0 && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                <CrystalRow
                  projects={circle.summoned}
                  activeIndex={circle.activeIndex}
                  onSelect={circle.select}
                  onStep={circle.step}
                />
                {circle.active && (
                  <FlairOrbit key={circle.active.id} project={circle.active} paused={detailsOpen} />
                )}
              </div>
            )}

            {/* Mirrors the title screen's "?" (top-4 left-4 of the page). The section starts
                pt-14 below the page top on phones, hence -top-10 there. z-10 keeps it under
                the flair tags, whose overlay passes taps through. */}
            {circle.hasAnySlot && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Clear the circle"
                className="absolute right-4 -top-10 z-10 grid size-9 place-items-center text-2xl opacity-80 hover:opacity-100 active:scale-90 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-parchment md:top-4"
              >
                <i className="hn hn-times-circle-solid" aria-hidden />
              </button>
            )}

            {circle.active && (
              <>
                <button
                  type="button"
                  onClick={() => setDetailsOpen(true)}
                  aria-label={`Pause and show ${circle.active.title} details`}
                  aria-haspopup="dialog"
                  className="absolute left-0 bottom-0 z-30 m-4 flex text-2xl opacity-80 hover:opacity-100 active:scale-90 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-parchment"
                >
                  <i className="hn hn-pause-solid" aria-hidden />
                </button>
                <CrystalDetailsModal
                  project={circle.active}
                  open={detailsOpen}
                  onClose={() => setDetailsOpen(false)}
                />
              </>
            )}
            <button
              onClick={handleToggleBook}
              aria-label={displayBook === "core" ? "Show flair book" : "Show core skills book"}
              className="absolute right-0 bottom-0 m-4 flex md:hidden text-2xl opacity-80 hover:opacity-100 active:scale-90 transition"
            >
              <i className={`hn ${displayBook === "core" ? "hn-book-heart-solid" : "hn-book-bookmark-solid"}`} />
            </button>
          </section>

          <div className="flex flex-col items-end">
            {/* ── core skill palette ── */}
            <section ref={coreBookRef} className={`${displayBook === "core" ? "flex" : "hidden"} md:flex min-h-0 h-full w-full flex-col md:py-4`}>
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
            <section className={`${displayBook === "flair" ? "flex" : "hidden"} md:flex min-h-0 h-full w-full flex-col md:py-4`}>
              <FlairBook active={circle.active} />
            </section>
          </div>
        </div>
      </div>
    </TitleScreen>
  );
}