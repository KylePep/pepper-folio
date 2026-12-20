import MapLegend from "@/components/MapLegend";
import WorldMap from "./world-map";
import TitleScreen from "@/components/TitleScreen";

export default function ProjectPage() {
  return (
    <TitleScreen
      id="projects"
      title="Project Atlas"
      subtitle="A Map of My Work"
      accent="#4ade80"
      helpButtonClassName="top-4 left-4"
      description={
        <>
          <p>Each marker on the map is a project I've built.</p>
          <p>Explore the world, open a marker, and dig into the details.</p>
        </>
      }
      controls={[
        { keys: ["Drag"], action: "Pan the map" },
        { keys: ["Scroll", "Pinch"], action: "Zoom" },
        { keys: ["Click"], action: "Open a project" },
      ]}
      startLabel="Explore"
    >
      <div className="relative h-full min-h-[600px] w-full overflow-hidden bg-[#a9c8cc]">
        <WorldMap />
        {/* Vignette */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(60,40,20,0.55)_100%)]"
        />

        <h2 className="pointer-events-none absolute left-1/2 top-18 z-10 -translate-x-1/2 text-xl md:text-3xl font-semibold text-stone-800 drop-shadow-[0_1px_2px_rgba(244,236,216,0.9)]">
          Projects
        </h2>

        {/* <MapLegend className="absolute top-18 left-3 z-10" /> */}
      </div>
    </TitleScreen>
  );
}