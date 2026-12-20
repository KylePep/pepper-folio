"use client"; // Needed if you're on Next.js; harmless in a Vite/React app.

import "maplibre-gl/dist/maplibre-gl.css";
import { MapError } from "./components/MapError";
import { ProjectCard } from "./components/ProjectCard";
import { useWorldMap } from "./useWorldMap";
import { ProjectView } from "./components/project-view/ProjectView";
import { MapCollectible } from "./components/MapCollectible";

export default function WorldMap() {
  const { map, containerRef, previewing, selected, select, clearPreviewing, clearSelected, error } = useWorldMap();

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />

      {map && <MapCollectible map={map} id="dogBiscuit" coordinates={[-0.12275181833896909, 41.41311155827208]} />}

      {error && <MapError message={error} />}
      {selected ? (
        <ProjectView project={selected} onClose={clearSelected} />
      ) : (
        previewing && (
          <ProjectCard project={previewing} onClose={clearPreviewing} onSelect={select} />
        )
      )}
    </div>
  );
}
