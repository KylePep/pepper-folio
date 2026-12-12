import WorldMap from "@/components/WorldMap";
import MapLegend from "@/components/MapLegend";

export default function ProjectPage() {
  return (
    <div className="relative h-full min-h-[600px] w-full overflow-hidden pt-18 md:pt-14">
      <WorldMap />

      {/* Vignette */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(60,40,20,0.55)_100%)]"
      />

      <h2 className="pointer-events-none absolute left-1/2 top-18 z-10 -translate-x-1/2 text-3xl font-semibold text-stone-800 drop-shadow-[0_1px_2px_rgba(244,236,216,0.9)]">
        Projects
      </h2>

      {/* <MapLegend className="absolute top-18 left-3 z-10" /> */}
    </div>
  );
}